#!/bin/sh
# Stops only the local MongoDB process started by this project.
cd "$(dirname "$0")" || exit 1

if [ ! -f runtime/mongod.pid ]; then
  echo "Local MongoDB is not running."
  exit 0
fi

process_id=$(cat runtime/mongod.pid)
if kill -0 "$process_id" 2>/dev/null; then
  kill "$process_id"
  echo "Stopped local MongoDB."
else
  echo "Local MongoDB is already stopped."
fi
rm -f runtime/mongod.pid
