#!/bin/sh
# Starts the free local MongoDB server and saves its files inside this project.
cd "$(dirname "$0")" || exit 1
mkdir -p runtime/data

if [ -f runtime/mongod.pid ] && kill -0 "$(cat runtime/mongod.pid)" 2>/dev/null; then
  echo "Local MongoDB is already running."
  exit 0
fi

nohup ./runtime/mongodb/bin/mongod \
  --dbpath ./runtime/data \
  --bind_ip 127.0.0.1 \
  --port 27017 \
  > ./runtime/mongod.log 2>&1 &
echo $! > ./runtime/mongod.pid
echo "Starting local MongoDB. Log: server/runtime/mongod.log"
