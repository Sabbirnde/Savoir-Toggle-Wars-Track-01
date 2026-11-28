const worker = {
  fetch(request: Request, env: { FRONTEND_SERVICE: { fetch(request: Request): Promise<Response> } }) {
    return env.FRONTEND_SERVICE.fetch(request);
  },
};

export default worker;
