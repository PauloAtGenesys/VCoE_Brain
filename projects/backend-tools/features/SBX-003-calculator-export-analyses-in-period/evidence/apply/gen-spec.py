# Builds apply-spec.json (SBX-003) from the tested statement texts in ../sql-final. Run from this folder.
import json
def sql(p):
    # the files in sql-final start with the '-- <element name>' header line that `oml describe --sql` adds; it is not part of the statement
    lines = open(p, encoding='utf-8').read().replace('\r\n', '\n').rstrip('\n').split('\n')
    return '\n'.join(lines[1:])
UL = sql('../sql-final/stmt-GetCalculatorUsageList-new.sql')
S1 = sql('../sql-final/stmt-SQL1-new.sql')
spec = {
 "structures": [
  {"name": "CalculatorUsageRow", "attributes": [
    {"name": "AnalysesInPeriod", "type": "Integer",
     "description": "Number of distinct analyses behind the whole table (all pages), not the sum of Times Used. Same value on every row."}]},
  {"name": "CalculatorDataStructure2", "attributes": [
    {"name": "AnalysesInPeriod", "type": "Long Integer",
     "description": "Number of distinct Salesforce-linked, user-created analyses in the period behind the whole Excel. Same value on every row."}]},
 ],
 "edits": [
  {"op": "addVariables", "action": "CalculatorExport/GetCalculatorUsage",
   "outputs": [{"name": "AnalysesInPeriod", "type": "Integer",
                "description": "Distinct analyses behind the whole table; 0 when the table is empty."}]},
  {"op": "set", "element": "CalculatorExport/GetCalculatorUsage/GetCalculatorUsageList", "properties": {"statement": UL}},
  {"op": "replaceNode", "element": "CalculatorExport/GetCalculatorUsage/Set outputs",
   "node": {"kind": "assign", "name": "Set outputs", "assign": {
       "List": "GetCalculatorUsageList.List",
       "TotalCount": "If(GetCalculatorUsageList.List.Empty, 0, GetCalculatorUsageList.List[0].CalculatorUsageRow.TotalCount)",
       "AnalysesInPeriod": "If(GetCalculatorUsageList.List.Empty, 0, GetCalculatorUsageList.List[0].CalculatorUsageRow.AnalysesInPeriod)"}}},
  {"op": "set", "element": "GetCalculatorData/SQL1", "properties": {"statement": S1}},
  {"op": "replaceNode", "element": "GetCalculatorData/RecordListToExcel1",
   "node": {"kind": "recordListToExcel", "name": "RecordListToExcel1", "recordList": "CalculatorDataStructureList",
            "attributeSelection": ["CalculatorId", "CalculatorName", "CalculatorStatus", "CalculatorIsVertical", "CalculatorIsEssential",
                                   "CalculatorIsActive", "EngagementChannelId", "EngagementChannelName", "TimesUsed", "AnalysesInPeriod"]}},
  {"op": "set", "element": "CalculatorExport/WebBlockInstance[0]/MainContent/ExportNote",
   "properties": {"style": "\"font-size-s text-neutral-7\""}},
  {"op": "addWidgets", "screen": "CalculatorExport", "parent": "WebBlockInstance[0]/MainContent", "area": "children", "index": 3,
   "widgets": [{"type": "If", "name": "IsAnalysesLineVisible", "condition": "GetCalculatorUsage.IsDataFetched",
     "trueBranch": [{"type": "Container", "name": "AnalysesInPeriodLine",
        "style": "\"font-size-s text-neutral-7 margin-bottom-base\"",
        "attributes": {"role": "\"status\"", "aria-live": "\"polite\""},
        "children": [
          {"type": "Text", "text": "Analyses in period: "},
          {"type": "Expression", "name": "AnalysesInPeriodCount", "style": "\"font-bold\"",
           "value": "FormatDecimal(GetCalculatorUsage.AnalysesInPeriod, 0, \".\", \",\")"}]}]}]},
 ]
}
json.dump(spec, open('apply-spec.json', 'w', encoding='utf-8'), indent=1, ensure_ascii=False)
