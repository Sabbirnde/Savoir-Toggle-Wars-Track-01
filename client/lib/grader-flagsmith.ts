import type { createFlagsmithInstance } from "@flagsmith/flagsmith";

const previewFlag = "savoir_grader_report_preview";
const monitoringFlag = "savoir_grader_monitoring_cta";
const identityKey = "savoir:grader:visitor";
const attributionWindowMs = 10 * 60 * 1000;

type Assignment = {
  treatment: boolean;
  enrollment?: {
    client: ReturnType<typeof createFlagsmithInstance>;
    flagName: string;
    experimentId: number;
    exposureKey: string;
    variant: string;
  };
};

let initialization: Promise<{ client: ReturnType<typeof createFlagsmithInstance>; identity: string } | null> | undefined;
let refreshing: Promise<void> | undefined;

async function getAssignment(flagName: string, treatmentValue: string, refreshExisting = false): Promise<Assignment | null> {
  const environmentID = process.env.NEXT_PUBLIC_FLAGSMITH_ENVIRONMENT_KEY?.trim();
  if (!environmentID) return null;

  const refresh = refreshExisting && initialization !== undefined;
  initialization ??= import("@flagsmith/flagsmith")
    .then(async ({ createFlagsmithInstance }) => {
      let identity = localStorage.getItem(identityKey);
      if (!identity) {
        identity = crypto.randomUUID();
        localStorage.setItem(identityKey, identity);
      }
      const client = createFlagsmithInstance();
      await client.init({ environmentID, identity, enableEvents: true });
      return { client, identity };
    })
    .catch(() => {
      initialization = undefined;
      console.warn("Flagsmith could not load the grader flags.");
      return null;
    });

  const session = await initialization;
  if (!session) return null;
  const { client, identity } = session;
  if (refresh) {
    refreshing ??= client.getFlags().finally(() => {
      refreshing = undefined;
    });
    try {
      await refreshing;
    } catch {
      console.warn("Flagsmith could not refresh the grader flags.");
      return null;
    }
  }
  const flag = client.getAllFlags()[flagName];
  if (!flag?.enabled || (flag.value !== "standard" && flag.value !== treatmentValue)) return null;
  const treatment = flag.value === treatmentValue;
  const variant = treatment ? treatmentValue : "control";
  return {
    treatment,
    enrollment: flag.experiment?.inExperiment && flag.variant === variant ? {
      client,
      flagName,
      experimentId: flag.experiment.id,
      variant,
      exposureKey: `savoir:grader:exposure:${environmentID}:${flag.experiment.id}:${identity}`,
    } : undefined,
  };
}

export async function initializeGraderFlagsmith() {
  const assignment = await getAssignment(previewFlag, "sample-preview");
  return assignment && { ...assignment, showPreview: assignment.treatment };
}

export function initializeMonitoringCta() {
  // The visitor may have opened the form before this experiment started.
  return getAssignment(monitoringFlag, "start-monitoring", true);
}

export function recordGraderExposure(assignment: Assignment) {
  const enrollment = assignment.enrollment;
  if (!enrollment) return;

  try {
    if (localStorage.getItem(enrollment.exposureKey) !== null) return;
    localStorage.setItem(enrollment.exposureKey, `${enrollment.variant}:${Date.now()}`);
    enrollment.client.trackExposureEvent(enrollment.flagName, {
      value: enrollment.variant,
      metadata: { experiment_id: enrollment.experimentId },
    });
    void enrollment.client.flushEvents().catch(() => undefined);
  } catch {
    // Experiment telemetry must leave the grader usable.
  }
}

function recordOutcome(assignment: Assignment | null | undefined, event: string) {
  const enrollment = assignment?.enrollment;
  if (!enrollment) return;

  try {
    const firstExposure = localStorage.getItem(enrollment.exposureKey);
    if (!firstExposure) return;
    const [variant, timestamp] = firstExposure.split(":");
    const elapsed = Date.now() - Number(timestamp);
    if (variant !== enrollment.variant || !Number.isFinite(elapsed) || elapsed < 0 || elapsed > attributionWindowMs) return;

    enrollment.client.trackEvent(event);
    void enrollment.client.flushEvents().catch(() => undefined);
  } catch {
    // Experiment telemetry must leave the grader usable.
  }
}

export function recordGraderOutcome(assignment: Assignment | null | undefined, accepted: boolean) {
  recordOutcome(assignment, accepted ? "savoir_grader_audit_accepted" : "savoir_grader_audit_submit_error");
}

export function recordMonitoringCtaClick(assignment: Assignment | null | undefined) {
  recordOutcome(assignment, "savoir_grader_monitoring_cta_clicked");
}
