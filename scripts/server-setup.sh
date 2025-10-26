#!/bin/bash

sudo apt update && sudo snap refresh
sudo apt install -y docker.io docker-compose git ufw
sudo usermod -aG docker $USER