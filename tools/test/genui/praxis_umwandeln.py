# Wandelt die 30 Praxisbeispiele (Referenz-YAML aus „Elio_GenUI_30_Praxisbeispiele“) in GenUI-Blöcke (JSON) um.
# Nutzung: python3 tools/test/genui/praxis_umwandeln.py <ordner-mit-examples>  → tools/test/genui/praxis/NN.json
# Dient als Abnahme: jedes Beispiel muss sich aus den vorhandenen Bausteinen und Fachfunktionen zusammensetzen lassen.
import sys, json, pathlib, yaml
SRC=pathlib.Path(sys.argv[1]); OUT=pathlib.Path(__file__).parent/'praxis'; OUT.mkdir(exist_ok=True)
FN={'voltageDrop':('electrical.voltageDrop.v1',{'lengthM':'length','crossSectionMm2':'area','currentA':'current','voltageV':'voltage'}),
 'heatPump':('energy.heatPump.v1',{'heatKwh':'heat','cop':'cop','priceEurKwh':'price'}),
 'ohm':('electrical.ohm.v1',{'voltageV':'voltage','resistanceOhm':'resistance'}),
 'powerTriangle':('electrical.powerTriangle.v1',{'voltageV':'voltage','currentA':'current','powerFactor':'pf'}),
 'threePhase':('electrical.threePhaseCurrent.v1',{'powerKw':'power','voltageV':'voltage','powerFactor':'pf'}),
 'motor':('electrical.motor.v1',{'outputKw':'output','efficiency':'eff','powerFactor':'pf','voltageV':'voltage'}),
 'energyCost':('energy.cost.v1',{'powerW':'power','hoursPerDay':'hours','days':'days','priceEurKwh':'price'}),
 'resistors':('electrical.resistors.v1',{'mode':'mode','r1':'r1','r2':'r2','voltageV':'voltage'}),
 'wireResistance':('electrical.wireResistance.v1',{'material':'material','lengthM':'length','crossSectionMm2':'area','tempC':'temp'}),
 'battery':('energy.battery.v1',{'capacityKwh':'capacity','usablePercent':'usable','efficiency':'eff','loadKw':'load'}),
 'lux':('lighting.illuminance.v1',{'count':'count','lumens':'lumens','areaM2':'area','utilization':'util','maintenance':'maintenance'})}
LAB={'resistance':['Leiterwiderstand','Ω'],'drop':['Spannungsfall','V'],'percent':['Relativer Spannungsfall','%'],'end':['Spannung an Last','V'],'loss':['Leitungsverlust','W'],'energy':['Energie','kWh'],'cost':['Kosten','€'],'current':['Strom','A'],'power':['Leistung','W'],'apparent':['Scheinleistung S','VA'],'active':['Wirkleistung P','W'],'reactive':['Blindleistung Q','var'],'angle':['Phasenwinkel','°'],'input':['Elektrische Leistung','kW'],'totalR':['Gesamtwiderstand','Ω'],'totalI':['Gesamtstrom','A'],'u1':['U1','V'],'u2':['U2','V'],'i1':['I1','A'],'i2':['I2','A'],'runtime':['Laufzeit','h'],'lux':['Mittlere Beleuchtungsstärke','lx']}
OUTS={'voltageDrop':['resistance','drop','percent','end','loss'],'heatPump':['energy','cost'],'ohm':['current','power'],'powerTriangle':['apparent','active','reactive','angle'],'threePhase':[None],'motor':['input','current'],'energyCost':['energy','cost'],'resistors':['totalR','totalI','u1','u2','i1','i2'],'wireResistance':['resistance'],'battery':['energy','runtime'],'lux':['lux']}
def fmt(v): return (f'{v:g}'.replace('.',',')) if isinstance(v,(int,float)) and not isinstance(v,bool) else str(v)
def ctrl(c):
    if c['type']=='range': return {'id':'c-'+c['key'],'type':'Slider','props':{'label':c['label'],'stateKey':c['key'],'min':c['min'],'max':c['max'],'step':c['step'],'unit':c.get('unit','')}}
    if c['type']=='boolean': return {'id':'c-'+c['key'],'type':'Toggle','props':{'label':c['label'],'stateKey':c['key']}}
    return {'id':'c-'+c['key'],'type':'Select','props':{'label':c['label'],'stateKey':c['key'],'options':[{'label':fmt(o),'value':o} for o in c['options']]}}
def metric(i,label,b,unit,dec=2): return {'id':i,'type':'Metric','props':{'label':label,'value':b,'unit':unit,'decimals':dec}}
def txt(i,s): return {'id':i,'type':'Text','props':{'value':s}}
def row(i,ch): return {'id':i,'type':'Row','props':{},'children':ch}
def presets(e): return [row('presets',[{'id':'p%d'%i,'type':'Button','props':{'label':p['label'],'action':{'type':'setState','values':p['values']}}} for i,p in enumerate(e['presets'])])] if e.get('presets') else []
def bau(e):
    k=e['kind']; st={c['key']:c['initial'] for c in e.get('controls',[])}; dv={}; kids=[]; S=lambda x:{'state':x}; D=lambda x:{'derived':x}
    ctrls=[ctrl(c) for c in e.get('controls',[])]
    if k=='calculator':
        fn,am=FN[e['function']]; outs=OUTS[e['function']]
        for o in outs:
            dv[o or 'wert']={'function':fn,'args':{a:S(s) for a,s in am.items()},**({'output':o} if o else {})}
        kids=ctrls+[txt('formel',e['formula']),row('werte',[metric('m-'+(o or 'wert'),*(LAB[o] if o else ['Leiterstrom','A'])[:1],D(o or 'wert'),(LAB[o] if o else ['','A'])[1]) for o in outs])]
        v=e.get('visual')
        if v=='drop': kids.append({'id':'bild','type':'Schematic','props':{'kind':'voltageDrop','values':{'sourceV':S('voltage'),'endV':D('end'),'lengthM':S('length'),'dropV':D('drop')}}})
        if v=='triangle': kids.append({'id':'bild','type':'Schematic','props':{'kind':'powerTriangle','values':{'active':D('active'),'reactive':D('reactive'),'apparent':D('apparent'),'angle':D('angle')}}})
        if v=='resistors': kids.append({'id':'bild','type':'Schematic','props':{'kind':'resistors','values':{'mode':S('mode'),'r1':S('r1'),'r2':S('r2'),'voltageV':S('voltage')}}})
        if v=='bars': kids.append({'id':'bild','type':'Bars','props':{'items':[{'label':'Spannung','value':S('voltage'),'max':48,'unit':'V'},{'label':'Widerstand','value':S('resistance'),'max':100,'unit':'Ω'}]}})
    elif k=='lighting':
        dv['pegel']={'function':'logic.select.v1','args':{'condition':S('on'),'ifTrue':S('brightness'),'ifFalse':0}}
        kids=[{'id':'vorschau','type':'LightPreview','props':{'groups':[{'count':S('count'),'level':D('pegel'),'kelvin':S('kelvin')}]}}]+ctrls+presets(e)
    elif k=='scenes':
        names=[]; [names.append(z[0]) for sc in e['scenes'] for z in sc['zones'] if z[0] not in names]
        lid={n:'l%d'%i for i,n in enumerate(names)}
        st['szene']='s0'
        kids=[{'id':'szenen','type':'LightScenes','props':{'stateKey':'szene','lights':[{'id':lid[n],'name':n} for n in names],
            'scenes':[{'id':'s%d'%i,'label':sc['title'],'lights':{lid[z[0]]:{'level':z[1],'kelvin':z[2]} for z in sc['zones']}} for i,sc in enumerate(e['scenes'])],'note':'Vorschlag – feste Werte, zum Vergleichen die Szenen antippen.'}}]
    elif k=='simulation':
        st['schritt']=0
        kids=[{'id':'ablauf','type':'Steps','props':{'stateKey':'schritt','graph':{'nodes':e['graph']['nodes'],'edges':e['graph']['edges']},
            'steps':[{k2:v for k2,v in {'title':s['title'],'description':s.get('description'),'metrics':{a:str(b) for a,b in (s.get('metrics') or {}).items()} or None,'active':s.get('active')}.items() if v is not None} for s in e['steps']]}}]
    elif k=='switching':
        dv['an']={'function':'logic.twoWay.v1','args':{'a':S('a'),'b':S('b')},'output':'on'}
        kids=ctrls+[{'id':'bild','type':'Schematic','props':{'kind':'twoWay','values':{'a':S('a'),'b':S('b'),'on':D('an')}}},metric('m-licht','Licht an',D('an'),'',0)]
    elif k=='impulse':
        st={'an':bool(e.get('initialOn',False)),'impulse':0}
        kids=[{'id':'bild','type':'Schematic','props':{'kind':'impulse','values':{'on':S('an')}}},row('w',[metric('m-imp','Impulse',S('impulse'),'',0),metric('m-zust','Licht an',S('an'),'',0)]),
              {'id':'taster','type':'Button','props':{'label':'Tasterimpuls auslösen','action':{'type':'update','toggle':['an'],'add':{'impulse':1}}}}]
    elif k=='dali':
        for g in ['g1','g2']: dv['p'+g]={'function':'logic.select.v1','args':{'condition':S('off'),'ifTrue':0,'ifFalse':S(g)}}
        kids=[{'id':'vorschau','type':'LightPreview','props':{'groups':[{'label':'Gruppe 1','count':3,'level':D('pg1'),'kelvin':3500},{'label':'Gruppe 2','count':3,'level':D('pg2'),'kelvin':3500}]}}]+ctrls
    elif k=='energyflow':
        for o in ['grid','import','export']: dv[o]={'function':'energy.flow.v1','args':{'pvKw':S('pv'),'loadKw':S('load'),'batteryKw':S('battery')},'output':o}
        kids=ctrls+[{'id':'bild','type':'Schematic','props':{'kind':'energyFlow','values':{'pvKw':S('pv'),'batteryKw':S('battery'),'loadKw':S('load'),'gridKw':D('grid')}}},row('w',[metric('m-imp','Netzbezug',D('import'),'kW'),metric('m-exp','Einspeisung',D('export'),'kW')])]
    elif k=='phasebalance':
        W={'a':2000,'b':1500,'c':1200,'d':400}; args={}
        for i,(kk,w) in enumerate(W.items(),1): args['w%d'%i]=w; args['ph%d'%i]=S(kk)
        for o in ['L1','L2','L3','diff']: dv[o]={'function':'electrical.phaseBalance.v1','args':args,'output':o}
        kids=ctrls+[{'id':'balken','type':'Bars','props':{'items':[{'label':o,'value':D(o),'max':16,'unit':'A'} for o in ['L1','L2','L3']]}},metric('m-diff','Größte Differenz',D('diff'),'A')]
    elif k=='room':
        for o in ['count','spacingX','spacingY']: dv[o]={'function':'lighting.grid.v1','args':{'widthM':S('width'),'lengthM':S('length'),'cols':S('cols'),'rows':S('rows')},'output':o}
        kids=[{'id':'bild','type':'Schematic','props':{'kind':'roomGrid','values':{'widthM':S('width'),'lengthM':S('length'),'cols':S('cols'),'rows':S('rows')}}}]+ctrls+[row('w',[metric('m-n','Spots',D('count'),'',0),metric('m-x','Raster quer',D('spacingX'),'m'),metric('m-y','Raster längs',D('spacingY'),'m')])]
    elif k=='presence':
        a={'occupied':S('occupied'),'lux':S('lux'),'threshold':S('threshold'),'delayMin':S('delay'),'elapsedMin':S('elapsed')}
        for o in ['on','level','remaining']: dv[o]={'function':'automation.presence.v1','args':a,'output':o}
        kids=[{'id':'vorschau','type':'LightPreview','props':{'groups':[{'count':1,'level':D('level'),'kelvin':3500}]}},row('w',[metric('m-an','Licht an',D('on'),'',0),metric('m-rest','Nachlauf übrig',D('remaining'),'min',0)])]+ctrls
    elif k=='shutter':
        kids=[{'id':'bild','type':'Schematic','props':{'kind':'shutter','values':{'position':S('position')}}}]+ctrls+presets(e)
    elif k=='materials':
        kids=[{'id':'liste','type':'QuantityTable','props':{'items':[{'name':i['name'],'price':i['price'],'quantity':i['quantity']} for i in e['items']]}},txt('hinweis','Fiktive Preise, netto – keine Bestellung.')]
    elif k=='checklist':
        for i,_ in enumerate(e['items']): st['p%d'%i]=False
        kids=[{'id':'liste','type':'Checklist','props':{'items':[{'label':x,'stateKey':'p%d'%i} for i,x in enumerate(e['items'])]}},txt('hinweis','Abgehakt heißt dokumentiert – keine Freigabe.')]
    elif k=='measurements':
        st['filter']='Alle'
        kids=[{'id':'tabelle','type':'Table','props':{'columns':[{'key':'circuit','label':'Stromkreis'},{'key':'kind','label':'Messart'},{'key':'value','label':'Wert'},{'key':'note','label':'Hinweis'}],'rows':e['items'],'filter':{'column':'kind','stateKey':'filter'}}},txt('hinweis','Beispieldaten – keine Bewertung oder Freigabe.')]
    elif k=='loadprofile':
        a={'base':e['base'],'extraOn':S('extra'),'extraKw':2,'startHour':S('start'),'durationH':S('duration')}
        for o in ['values','energy','peak','extraEnergy']: dv[o]={'function':'energy.loadProfile.v1','args':a,'output':o}
        kids=[{'id':'diagramm','type':'BarChart','props':{'label':'Last je Stunde','values':D('values'),'base':e['base'],'unit':'kW'}},row('w',[metric('m-e','Tagesenergie',D('energy'),'kWh'),metric('m-p','Spitzenlast',D('peak'),'kW'),metric('m-z','Zusatzenergie',D('extraEnergy'),'kWh')])]+ctrls
    elif k=='decision':
        st['weg']='start'
        tree={n:({'result':v['result']} if 'result' in v else {'question':v['question'],'answers':[{'label':a,'target':b} for a,b in v['answers']]}) for n,v in e['tree'].items()}
        kids=[{'id':'baum','type':'DecisionTree','props':{'stateKey':'weg','start':'start','tree':tree}}]
    else: raise SystemExit('unbekannt '+k)
    return {'blockId':'b'+e['id'],'initialState':st,'derived':dv,'root':{'id':'karte','type':'Card','props':{'title':e['title']},'children':kids}}
for f in sorted(SRC.glob('*.yaml')):
    e=yaml.safe_load(f.read_text(encoding='utf-8')); b=bau(e)
    (OUT/(f.stem+'.json')).write_text(json.dumps({'titel':e['title'],'frage':e['prompt'],'expected':e.get('expected'),'block':b},ensure_ascii=False,indent=1),encoding='utf-8')
print('ok',len(list(OUT.glob('*.json'))))
