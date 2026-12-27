import { App } from 'aws-cdk-lib';
import { ApiStack } from './ApiStack.ts';

const personalAccount = '478393948829';

new ApiStack(new App(), 'play-port-api', {
  env: { account: personalAccount, region: 'eu-central-1' },
  lambdaEnvironment: {
    TMDB_READ_ACCESS_TOKEN: requiredEnv('TMDB_READ_ACCESS_TOKEN'),
    OMDB_API_KEY: requiredEnv('OMDB_API_KEY'),
  },
});

function requiredEnv(name: string): string {
  const value = process.env[name];
  if (!value) {
    throw new Error(`Missing environment variable ${name}`);
  }
  return value;
}
