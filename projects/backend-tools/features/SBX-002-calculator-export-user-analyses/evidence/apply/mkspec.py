# Builds apply-spec.json for SBX-002 slice 1. Usage: python mkspec.py <producer CVP_ValueProposition_CS.oml> <out.json>
import json,sys,os
here=os.path.dirname(os.path.abspath(__file__)); imp=os.path.join(here,'..','impact')
def rd(n): return open(os.path.join(imp,n),encoding='utf8').read().replace('\r','').rstrip('\n')+'\n'
DESC="Session status that marks an analysis created by the automation (SBX-002)"
def node(el,stmt):
    e=[{"op":"set","element":el,"properties":{"statement":stmt}}]
    for n in ("LeadGeneratedStatusId","AutomatedStatusId"):
        e.append({"op":"add","parent":el,"type":"ISQLInputParameter","name":n,"properties":{"DataType":"ExerciseStatus Identifier","Description":DESC}})
    e.append({"op":"setArgs","element":el,"args":{"LeadGeneratedStatusId":"Entities.ExerciseStatus.LeadGenerated","AutomatedStatusId":"Entities.ExerciseStatus.Automated"}})
    return e
spec={"references":[{"producer":sys.argv[1],"elements":["ExerciseSession","ExerciseStatus"]}],
 "edits":node("CalculatorExport/GetCalculatorUsage/GetCalculatorUsageList",rd('stmt-GetCalculatorUsageList-new.sql'))+node("GetCalculatorData/SQL1",rd('stmt-SQL1-new.sql'))}
json.dump(spec,open(sys.argv[2],'w'),indent=1)
