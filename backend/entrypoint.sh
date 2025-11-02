#!/bin/sh
echo "Generating Prisma Client..."
npx prisma generate

echo "Running database migrations..."
npx prisma migrate deploy


echo "Seeding data in to the database"
npm run seed

echo "Starting NestJS server..."
exec npm run start:dev