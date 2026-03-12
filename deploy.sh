#!/bin/bash
set -e

echo "EW Engenharia Production Deploy Ubuntu"

# 1. Deps
sudo apt update
sudo apt install -y nginx mongodb nodejs npm python3-pip python3-venv supervisor pm2

# 2. Mongo
sudo systemctl start mongodb
sudo systemctl enable mongodb

# 3. Backend Python
cd backend
python3 -m venv venv
source venv/bin/activate
pip install -r requirements.txt
sudo supervisorctl reread
sudo supervisorctl update
sudo supervisorctl start ew-python

# 4. Backend Node (PM2)
npm install -g pm2
pm2 start ecosystem.config.js --env production
pm2 save
pm2 startup

# 5. Frontend build
cd ../frontend
npm install
npm run build
sudo cp -r build/* /var/www/html/

# 6. Nginx
sudo cp nginx.conf /etc/nginx/sites-available/ew-engenharia
sudo ln -s /etc/nginx/sites-available/ew-engenharia /etc/nginx/sites-enabled/
sudo rm /etc/nginx/sites-enabled/default
sudo nginx -t && sudo systemctl restart nginx

echo "Deploy complete! Access http://your-server"
echo "Configure .env and SSL (certbot)"
