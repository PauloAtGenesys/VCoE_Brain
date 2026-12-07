# CVP_REST_CS — data model

Source: local `.oml` snapshot of Dev (application folder `CVP Core REST`), read only with `oml`, 2026-12-07, os-architect (Wave 2b). App: CVP Core REST ([../02-apps/cvp-core-rest.md](../02-apps/cvp-core-rest.md)). Module type: Service (Core Service `_CS`). Last-changed dates are not available from the file: compare with Service Center before trusting details.

## Entities
### API_Key (Public=Yes, Expose Read Only=Yes)
| Attribute | Type | Mandatory | Notes |
|---|---|---|---|
| Id | Integer | Yes | PK, auto-number |
| AppId | Text 50 | Yes |  |
| Key | Text 100 | Yes |  |
| ExpirationDate | Date Time | Yes |  |
| Name | Text 50 | Yes |  |
| JobTitle | Text 50 | Yes |  |
| Phone | Phone Number 20 | Yes |  |
| Email | Email 250 | Yes |  |
| CreatedBy | User Identifier | No | FK `User`, delete rule Protect |
| CreatedOn | Date Time | No |  |
| UpdatedBy | User Identifier | No | FK `User`, delete rule Protect |
| UpdatedOn | Date Time | No |  |
| Is_Active | Boolean | Yes |  |
Indexes: AutoIndex_UpdatedBy, AutoIndex_CreatedBy

## Logic and notes
Public server actions: `API_Key_CreateOrUpdate` (template stamping; **no role check, no validation, no key generation**: the key text is typed by whoever calls it; only the Backoffice `CVP_Backoffice_AccessManagement_CW` calls it), `API_Key_Delete`, `API_Key_ToggleActive` (both unused). Exceptions `API_KeyNotFound` and `API_ContactNotFound` (the second is not raised anywhere in this module).

## Notes
- `API_Key` is the credential store for the REST API in `CVP_ExternalInterface` (see [cvp-core-rest.md](../02-apps/cvp-core-rest.md)): the caller sends `AppId` + `Key` in headers; the check is `AppId = x and Key = y and Is_Active and ExpirationDate >= now`.
- The **Key is stored in clear text** (Text 100) in a Public entity with Expose Read Only = Yes (no hash, no secret vault). The owner's contact data (Name, JobTitle, Phone, Email, all mandatory) is stored in the same row: personal data in the credential table.
- `Id` is `Integer` (TC-ENT-01 says Long Integer), `Key` is a reserved-looking word as attribute name (works, avoid in SQL).
- No unique index on `(AppId, Key)` or `AppId`.
