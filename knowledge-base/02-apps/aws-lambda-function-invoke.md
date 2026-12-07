# AWS Lambda Function Invoke

Source: Dev (gcsi-dev), local `.oml` read with `oml` (read-only), 2026-12-07, os-architect (Wave 3, normal depth). Module `AWS_LambdaFunction_IS` v11.55.44 (Service, last modified 2026-03-07). Statements marked *(inferred)* or *(unverified)* were not read from the logic. The extension `AWS_LambdaFunction_EXT` (C#, Forge) was not available to read.

**Function (landscape row):** Foundation connector to invoke an AWS Lambda function (synchronously, asynchronously or as a dry run) from OutSystems, used by the PowerPoint generation service.

## 1. Purpose
One public action `Lambda_Invoke(AccessKey, SecretAccessKey, SessionToken, Region, LambdaFunction, InvocationType, Payload) -> Response, IsSuccess, Error` wraps the extension action `Invoke`. Verified logic: success sets `IsSuccess = True` and returns `Invoke_Response`; **any exception** is caught (`keep transaction`) and returned as `IsSuccess = False` + `Error` text, so callers must check the flag. Static entities `InvocationType` (Synchronous, Asynchronous, DryRun) and `RegionEndpoint` (AWS regions: AFSouth1, APEast1, ... CNNorth1 and more; public) type the inputs.

## 2. Modules
| Module | Type | Layer | Holds |
|---|---|---|---|
| AWS_LambdaFunction_IS | Service | Foundation (`_IS`) | 1 public server action, 1 structure `Invoke_Response`, 2 public static entities, platform site properties only |

## 3. Security and settings
Credentials are **inputs of every call**: the module stores nothing and has no Site Properties; each consumer must hold the keys. No roles, no REST, no timers, no entities. Region and function name also inputs.

## 4. Producers / consumers
| Producer | Consumers seen |
|---|---|
| AWS_LambdaFunction_IS | `CVP Service PowerPoint` (CVP family; the app is not in this batch), `LambdaInvocationSample` |
| AWS_LambdaFunction_EXT (Forge extension) | AWS_LambdaFunction_IS |

## 5. Deviations from os-standards
| Sev | Deviation | Why | Fix |
|---|---|---|---|
| MAJOR | AWS access key, secret key and session token passed as plain Text parameters | Callers end up storing them (site properties or entities); risk of logging | Prefer IAM role / short-lived token fetched by the connector from a secret Site Property |
| MINOR | Catch-all `All Exceptions` swallows the stack and only returns the message | Loses diagnostics | Log with `LogMessage` at error level |
| INFO | No timeout parameter | Lambda call may wait for the 180 s request timeout | Add timeout |

## 6. Open questions
1. Where does `CVP Service PowerPoint` store the AWS keys?

## Observed conventions
| Area | Convention | Examples (module -> element) | Evidence (n/total) | New / Matches TC-xx / Contradicts TC-xx |
|---|---|---|---|---|
| Module naming | `<Vendor>_<Service>_IS` for connectors, extension named `_EXT` | AWS_LambdaFunction_IS, AWS_LambdaFunction_EXT, JSONata_IS / JSONata_EXT | 3 | New (consistent with os-standards `_IS`) |
| Error handling | Connector actions return `IsSuccess` + `Error` instead of raising | Lambda_Invoke | 1 | New |

## Glossary terms
| Term | Meaning | Evidence |
|---|---|---|
| Invocation type | Synchronous (wait), Asynchronous (event) or DryRun (validate only) | Static `InvocationType` |
