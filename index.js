if (process.env.VERCEL === '1') {
  module.exports = async function handler(req, res) {
    const { default: handleRequest } = await import('./index.mjs');
    return handleRequest(req, res);
  };
} else {
  import('./index.mjs').catch(error => {
    console.error('Could not start the .dot server.', error);
    process.exitCode = 1;
  });
}
