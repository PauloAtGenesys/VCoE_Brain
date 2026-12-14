import json,sys
ul=open('ul_new.sql',encoding='utf-8').read()
s1=open('s1_new.sql',encoding='utf-8').read()
css=""".flex-wrap { flex-wrap: wrap; }
.align-items-flex-start { align-items: flex-start; }
.gap-base { gap: var(--space-base); }
.filter-switch { white-space: nowrap; }
.period-field { flex: 0 1 220px; min-width: 0; }
.period-message { min-height: 20px; }
.period-clear { padding-top: 28px; }
"""
def C(style,children,name=None):
    d={"type":"Container","style":'"%s"'%style,"children":children}
    if name: d["name"]=name
    return d
def label(name,target,text,style):
    return {"type":"Label","name":name,"targetWidget":target,"style":'"%s"'%style,"children":[{"type":"Text","text":text}]} if name else {"type":"Label","targetWidget":target,"style":'"%s"'%style,"children":[{"type":"Text","text":text}]}
def sw(name,var,text):
    return C("display-flex align-items-center filter-switch",[
      {"type":"Switch","name":name,"variable":var,"onChange":"OnFilterChange"},
      label(None,name,text,"margin-left-s")])
row1=C("display-flex flex-wrap align-items-center gap-base margin-bottom-s",[
  sw("OnlySalesforceLinkedSwitch","OnlySalesforceLinked","Only Salesforce-linked analyses"),
  sw("OnlyActiveSwitch","OnlyActive","Only active records")])
def field(nm,lab,txt,inp,var,msg):
    return C("period-field display-flex flex-direction-column",[
      label(lab,inp,txt,"margin-bottom-s"),
      {"type":"Input","name":inp,"variable":var,"mandatory":"False","onChange":"OnFilterChange"},
      C("period-message",[],msg)],nm)
period=C("display-flex flex-wrap align-items-flex-start gap-base margin-bottom-s",[
  field("FromField","FromDateLabel","From","FromDateInput","FromDate","FromMessage"),
  field("ToField","ToDateLabel","To","ToDateInput","ToDate","ToMessage"),
  C("period-clear",[{"type":"Button","name":"ClearDatesButton","style":'"btn"',"onClick":"ClearDatesOnClick","children":[{"type":"Text","text":"Clear"}]}],"ClearField")],"Period")
mode=sys.argv[1] if len(sys.argv)>1 else 'A'
edits=[
 {"op":"set","element":"GetCalculatorData/SQL1","properties":{"statement":s1}},
 {"op":"set","element":"CalculatorExport/GetCalculatorUsage/GetCalculatorUsageList","properties":{"statement":ul}},
 {"op":"set","element":"CalculatorExport","properties":{"styleSheet":css}},
 {"op":"replaceWidgets","at":"CalculatorExport/WebBlockInstance[0]/MainContent/Filters","widgets":[row1]},
 {"op":"addWidgets","screen":"CalculatorExport","parent":"WebBlockInstance[0]/MainContent","area":"children","index":1,"widgets":[period]},
]
json.dump({"edits":edits},open('fix-spec.json','w'),indent=1)
