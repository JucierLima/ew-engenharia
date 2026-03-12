module.exports = {
  apps: [{
    name: 'ew-backend-node',
    script: 'backend-node/server.js',
    instances: 1,
    autorestart: true,
    watch: false,
    max_memory_restart: '1G',
    env: {
      NODE_ENV: 'production',
      PORT: 3001
    }
  }]
};
