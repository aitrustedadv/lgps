#!/bin/bash
cd ~/projects/GPS/aws/0004/backend
zip -r lambda.zip app/
aws lambda update-function-code \
  --function-name LifetimeGPSFunction \
  --zip-file fileb://lambda.zip \
  --region ap-southeast-2
