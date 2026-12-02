# Flipkart-style Commerce Starter (Android + iOS)

A learning starter project: Expo React Native app + Express API + MongoDB + Docker Compose + GitHub Actions deployment to AWS EC2.

## Architecture
- `mobile/`: Android/iOS app (Expo). The app calls the backend API over HTTPS in production.
- `backend/`: Express REST API with product listing, product detail, cart, health check.
- `docker-compose.yml`: API + MongoDB on EC2.
- `.github/workflows/deploy.yml`: tests/builds backend image, pushes to Docker Hub, SSH deploys Compose stack to EC2.

> Important: Docker runs the backend and database on EC2. It does not run the Android/iOS app as a server. The mobile app is built as an Android APK/AAB and iOS app using Expo/EAS (or local native build tools).

## 1. Run backend locally
Requirements: Docker Engine + Docker Compose plugin.

```bash
cp .env.example .env
docker compose up -d --build
docker compose ps
curl http://localhost:8080/api/health
curl http://localhost:8080/api/products
```

## 2. Run mobile app
Install Node.js LTS and Expo Go on your phone. From `mobile/`:

```bash
npm install
```

Create `mobile/.env`:
```env
EXPO_PUBLIC_API_URL=http://YOUR_COMPUTER_LAN_IP:8080/api
```
Then:
```bash
npx expo start
```
Scan the QR code with Expo Go. Your phone and computer must be on the same network. Do not use `localhost` as the phone's API host.

## 3. Deploy backend to AWS EC2
On Ubuntu EC2, install Docker Engine and the Compose plugin. Open inbound TCP port 8080 temporarily for testing, or preferably configure HTTPS with a domain and reverse proxy before public production use.

On EC2:
```bash
sudo apt-get update
sudo apt-get install -y git
mkdir -p ~/flipkart-style-commerce
```
The GitHub Actions workflow expects the repository to be cloned at `~/flipkart-style-commerce`. Clone it once:
```bash
git clone https://github.com/YOUR_GITHUB_USERNAME/YOUR_REPOSITORY.git ~/flipkart-style-commerce
```
Create `.env` in that folder:
```bash
cd ~/flipkart-style-commerce
cp .env.example .env
nano .env
```
Set a long random `MONGO_ROOT_PASSWORD` and `JWT_SECRET`. Keep `.env` out of Git.

## 4. GitHub repository secrets
Add these under Settings -> Secrets and variables -> Actions:
- `EC2_HOST`: EC2 public IPv4 or DNS
- `EC2_USER`: `ubuntu`
- `EC2_SSH_KEY`: private key contents for the deployment key whose public key is in EC2 `~/.ssh/authorized_keys`
- `DOCKERHUB_USERNAME`: Docker Hub username
- `DOCKERHUB_TOKEN`: Docker Hub access token

The EC2 security group must allow SSH (port 22) from your trusted IP and the API port only as needed. For a production app, use HTTPS (443), not plain HTTP.

## 5. GitHub Actions deployment
Update the image name in `.github/workflows/deploy.yml` if needed. Push to `master`; Actions builds and pushes the API image, then connects to EC2 and runs `docker compose pull` and `docker compose up -d`.

## 6. Point the phone app to AWS
Set `mobile/.env`:
```env
EXPO_PUBLIC_API_URL=https://YOUR_DOMAIN/api
```
For a temporary test only:
```env
EXPO_PUBLIC_API_URL=http://YOUR_EC2_PUBLIC_IP:8080/api
```
Then build with EAS:
```bash
cd mobile
npm install
npx eas-cli login
npx eas-cli build:configure
npx eas-cli build --platform android
npx eas-cli build --platform ios
```
iOS builds/signing and App Store distribution require Apple Developer credentials. Android APK/AAB signing and Play Store release require the relevant Android/Google Play setup.

## API endpoints
- `GET /api/health`
- `GET /api/products`
- `GET /api/products/:id`
- `POST /api/cart` body: `{ "productId": "seed-product-1", "quantity": 1 }`
- `GET /api/cart`

This is a starter for learning, not a production Flipkart clone. Before real customers/payments, add authentication, authorization, address/order management, payment gateway integration, input validation, rate limiting, backups, monitoring, HTTPS, and security review.
