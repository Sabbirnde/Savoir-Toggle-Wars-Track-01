import type { createFlagsmithInstance } from "@flagsmith/flagsmith";

const flagName = "savoir_grader_report_preview";
const identityKey = "savoir:grader:visitor";
const attributionWindowMs = 10 * 60 * 1000;

type GraderAssignment = {
  showPreview: boolean;
  enrollment?: {
    client: ReturnType<typeof createFlagsmithInstance>;
    experimentId: number;
    exposureKey: string;
    variant: "control" | "sample-preview";
  };
};

let initialization: Promise<GraderAssignment | null> | undefined;

export function initializeGraderFlagsmith(): Promise<GraderAssignment | null> {
  const environmentID = process.env.NEXT_PUBLIC_FLAGSMITH_ENVIRONMENT_KEY?.trim();
  if (!environmentID) return Promise.resolve(null);

  initialization ??= import("@flagsmith/flagsmith")
    .then(async ({ createFlagsmithInstance }): Promise<GraderAssignment | null> => {
      let identity = localStorage.getItem(identityKey);
      if (!identity) {
        identity = crypto.randomUUID();
        localStorage.setItem(identityKey, identity);
      }
      const client = createFlagsmithInstance();
      await client.init({ environmentID, identity, enableEvents: true });
      const flag = client.getAllFlags()[flagName];
      if (!flag?.enabled || (flag.value !== "standard" && flag.value !== "sample-preview")) {
        return null;
      }
      const showPreview = flag.value === "sample-preview";
      const variant = showPreview ? "sample-preview" : "control";
      if (!flag.experiment?.inExperiment || flag.variant !== variant) return { showPreview };
      return {
        showPreview,
        enrollment: {
          client,
          experimentId: flag.experiment.id,
          variant,
          exposureKey: `savoir:grader:exposure:${environmentID}:${flag.experiment.id}:${identity}`,
        },
      };
    })
    .catch(() => {
      initialization = undefined;
      console.warn("Flagsmith could not load the grader flags.");
      return null;
    });

  return initialization;
}

export function recordGraderExposure(assignment: GraderAssignment) {
  const enrollment = assignment.enrollment;
  if (!enrollment) return;

  try {
    if (localStorage.getItem(enrollment.exposureKey) !== null) return;
    localStorage.setItem(enrollment.exposureKey, `${enrollment.variant}:${Date.now()}`);
    enrollment.client.trackExposureEvent(flagName, {
      value: enrollment.variant,
      metadata: { experiment_id: enrollment.experimentId },
    });
    void enrollment.client.flushEvents().catch(() => undefined);
  } catch {
    // Experiment telemetry must leave the grader usable.
  }
}

export function recordGraderOutcome(assignment: GraderAssignment | null | undefined, accepted: boolean) {
  const enrollment = assignment?.enrollment;
  if (!enrollment) return;

  try {
    const firstExposure = localStorage.getItem(enrollment.exposureKey);
    if (!firstExposure) return;
    const [variant, timestamp] = firstExposure.split(":");
    const elapsed = Date.now() - Number(timestamp);
    if (variant !== enrollment.variant || !Number.isFinite(elapsed) || elapsed < 0 || elapsed > attributionWindowMs) return;

    enrollment.client.trackEvent(accepted ? "savoir_grader_audit_accepted" : "savoir_grader_audit_submit_error");
    void enrollment.client.flushEvents().catch(() => undefined);
  } catch {
    // Experiment telemetry must leave the grader usable.
  }
}
