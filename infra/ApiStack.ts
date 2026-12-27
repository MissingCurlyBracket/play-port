import {
  CfnOutput,
  Duration,
  RemovalPolicy,
  Stack,
  type StackProps,
} from 'aws-cdk-lib';
import { HttpApi, HttpMethod } from 'aws-cdk-lib/aws-apigatewayv2';
import { HttpLambdaIntegration } from 'aws-cdk-lib/aws-apigatewayv2-integrations';
import { Runtime } from 'aws-cdk-lib/aws-lambda';
import { NodejsFunction } from 'aws-cdk-lib/aws-lambda-nodejs';
import { LogGroup, RetentionDays } from 'aws-cdk-lib/aws-logs';
import type { Construct } from 'constructs';
import { routes } from '../functions/routes.ts';

interface ApiStackProps extends StackProps {
  lambdaEnvironment: Record<string, string>;
}

export class ApiStack extends Stack {
  constructor(scope: Construct, id: string, props: ApiStackProps) {
    super(scope, id, props);

    const api = new HttpApi(this, 'HttpApi', { apiName: id });

    for (const { path, handler } of routes) {
      const lambda = this.createLambda(handler, props.lambdaEnvironment);
      api.addRoutes({
        path,
        methods: [HttpMethod.GET],
        integration: new HttpLambdaIntegration(`${handler}Integration`, lambda),
      });
    }

    new CfnOutput(this, 'ApiUrl', { value: api.apiEndpoint });
  }

  private createLambda(
    handler: string,
    environment: Record<string, string>,
  ): NodejsFunction {
    return new NodejsFunction(this, handler, {
      entry: 'functions/handler.ts',
      handler,
      runtime: Runtime.NODEJS_24_X,
      memorySize: 1024,
      timeout: Duration.seconds(6),
      environment,
      bundling: { sourceMap: true, tsconfig: 'functions/tsconfig.json' },
      logGroup: new LogGroup(this, `${handler}Logs`, {
        retention: RetentionDays.ONE_MONTH,
        removalPolicy: RemovalPolicy.DESTROY,
      }),
    });
  }
}
