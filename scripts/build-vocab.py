#!/usr/bin/env python3
"""machbar Round 4: B2 학습 어휘 데이터 생성 스크립트.

입력
  1) wortkalr/index.html (https://github.com/jurnjihyun-spec/wortkalr) 의 단어 사전 W 와 묶음 G
  2) src/data/lexicon.ts (Round 3 세트 B 문항 핵심 어휘)
출력
  src/data/vocab/words.json  (학습 어휘 + 형태·의미 묶음 + 검토 기록)

실행: python3 -I scripts/build-vocab.py <wortkalr/index.html>
아래 표들은 사람이 검토해 직접 적은 값이다(자동 생성 아님).
"""
import json, re, sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
WK = Path(sys.argv[1])

# ── wortkalr 원본 읽기 ──
html = WK.read_text(encoding='utf-8')
sc = html[html.index('<script>') + 8:]
dec = json.JSONDecoder()
W, end = dec.raw_decode(sc[sc.index('{'):])
rest = sc[sc.index('{') + end:]
G, _ = dec.raw_decode(rest[rest.index('{'):])

# ── 검토 표 ──
# 명사의 성 (wortkalr 원본에는 관사가 없다)
DER = """Herd Rand Bescheid Kontoauszug Bürgerkrieg Fleck Rabatt Kamm Inhalt Prospekt Zutritt Locher Verbrecher Widerspruch
Verbraucher Gutschein Sack Abfallbehälter Sturm Einfluss Harn Donner Aufenthalt Nachweis Magen Mais Urin Steuerberater Umgang
Schritt Durchschnitt Schadstoff Zugang Zusatzstoff Zweifel Warenkorb Förster Staub Rasen Blutdruck Erhalt Mangel Bedarf Einbruch
Rahm Abschnitt Knochen Strumpf Zufall Flugbegleiter Streit Beutel Mord Wirt Nerv Auswurf Empfang Hügel Zuschlag Hagel Kreis
Betrag Stoff Anatom Mantel Geruch Diebstahl Zoll Nebel Verstoß Muskel Fortschritt Ablauf Deckel Zusammenhang Zins Vorwurf
Wirbelsturm Kunststoff Auftrag Enkel Kittel Rollstuhl Auswanderer Dreck Zweck Sonnenuntergang Umfang Gegner Zustand Flüchtling
Haushalt Verzehr Darm Geschäftsführer Nachwuchs Aufkleber Nagel Abfall Lieferant Verlust Essig Speck""".split()
DIE = """Gewohnheit Nadel Anleitung Fernbedienung Tagung Verwaltung Begleitung Herausforderung Wolle Überschwemmung Beschäftigung
Auskunft Weise Stelle Sucht Filiale Zange Flüssigkeit Schüssel Tätigkeit Infektion Praxis Absprache Begabung Vermittlung Pension
Zulassung Stufe Einwanderung Versicherung Herkunft Hitze Notiz Vorschrift Kiste Umgebung Niederlage Münze Annahme Kontaktaufnahme
Genehmigung Erstellung Gewalt Panne Scheibe Maßnahme Erlaubnis Lieferzeit Sitzung Übersetzung Kette Reklame Akte Betreuung
Schwangerschaft Kanne Haltung Ankunft Anlage Konkurrenz Fähre Wartung Gewerkschaft Verzeihung Narkose Gegend Haut Regierung
Abwechslung Instandhaltung Ausnahme Spritze Schublade Unterkunft Stimmung Übertragung Vorwahl Grippe Ausgabe Zutat Vorfahrt
Leistung Entlassung Fortsetzung Mehrwertsteuer Tafel Urkunde Verfügung Erholung Salbe Gelegenheit Verlegung Scheidung Strafe
Störung Bescheinigung Zuverlässigkeit Gebühr Mahnung Abrechnung Bilanz Bühne Voraussetzung Schuld Anzahl Moderation Durchsage
Steckdose Bestellung Anprobe Dienstleistung Zunge Anwendung Absicht Nachnahme Ergänzung Aufnahme Zunahme Abnahme Abwicklung
Umleitung Mandel Spur Energieverschwendung Begründung Bearbeitung Einnahme Einleitung Anzeige Verstärkung Laune Windel Vertretung
Fortbildung Schachtel Pflicht Mode Meldung Anerkennung Überschrift Vergütung Menge Zeile Schere Bewerbung Geduld Verdauung
Verantwortung Recherche Beziehung Nachhilfe Seife Rücksicht Strecke Veranstaltung Ansage Hefe Stellenanzeige Erziehung Garderobe
Anweisung Unterlage Trennung Ausstattung Ablage Stoßstange""".split()
DAS = """Geschirr Gebiet Getreide Stempelkissen Gewissen Klima Angebot Heimweh Geheimnis Referat Erlebnis Tal Gewicht Abwasser Gedicht
Abgas Unwetter Besteck Gewitter Korn Rind Nahrungsmittel Eigentum Eiweiß Tuch Streichholz Konsulat Taschengeld Gewürz Lokal Heim
Gesicht Mehl Entgelt Opfer Holz Gericht Geschlecht Öl Gebirge Pech Verhältnis Kalb Plakat Loch Niveau Vorkommen Herkunftsland
Gehalt Inserat Urteil""".split()
SPECIAL_GENDER = {'Angehörige': 'der/die'}

# 분리동사 (현재형에서 전철이 떨어지는 동사)
SEPARABLE = set("""abhalten festhalten einschalten aufheben auftreten einlegen aufgeben abstimmen entgegenkommen aufladen wegwerfen
anerkennen aussuchen ausmachen anschließen einstellen aufmachen aufbewahren ankommen zustimmen festlegen einbrechen vorhaben
zudrehen aufzeichnen einrichten festsetzen zurücklassen aufkommen nachschlagen eintragen anheben zusagen einsperren abspülen
einfügen anziehen wegschmeißen vorschreiben anhaben zurechtkommen zubereiten anrichten einschlafen zugeben zumachen beilegen
anrechnen abschreiben anschnallen ausnehmen weitergeben festkleben einhalten hinweisen aufstehen ausstellen ausreichen aufschreiben
aufdrehen abdrehen umdrehen ausrichten auswandern anliefern ausgeben ankündigen ausliefern auslösen aufhören zustellen vortragen
festnehmen auffordern feststehen abziehen zusammenfassen abmelden anfordern abheben einreichen abheften einführen durchführen
aufführen anschauen abspeichern abschätzen ausüben übereinstimmen herstellen ablehnen aufregen""".split()) | {'sich angewöhnen', 'sich auseinandersetzen', 'sich anstrengen'}

# 결합 표현 (전치사·격). B2 독해·청해에서 바꿔 말하기에 자주 쓰이는 것 위주
GOV = {
    'verzichten': 'auf + Akk.', 'sich kümmern': 'um + Akk.', 'sich bewerben': 'um + Akk. / bei + Dat.', 'zustimmen': '+ Dat.',
    'sich auseinandersetzen': 'mit + Dat.', 'hinweisen': 'auf + Akk.', 'sich erkundigen': 'nach + Dat.', 'sich eignen': 'für + Akk.',
    'berichten': 'über + Akk. / von + Dat.', 'stammen': 'aus + Dat.', 'sich bemühen': 'um + Akk.', 'zweifeln': 'an + Dat.',
    'sich entschließen': 'zu + Dat.', 'auffordern': 'jdn. zu + Dat.', 'überzeugen': 'jdn. von + Dat.', 'leiden': 'an / unter + Dat.',
    'sich wundern': 'über + Akk.', 'klagen': 'über + Akk.', 'rechnen': 'mit + Dat.', 'protestieren': 'gegen + Akk.',
    'widersprechen': '+ Dat.', 'begegnen': '+ Dat.', 'dienen': '+ Dat. / zu + Dat.', 'schaden': '+ Dat.', 'gelingen': 'es gelingt jdm.',
    'übereinstimmen': 'mit + Dat.', 'sich irren': 'in + Dat.', 'sich anstrengen': '', 'sich erholen': 'von + Dat.',
    'umgehen': 'mit + Dat. (다루다, 분리) / 우회하다(비분리)', 'abhalten': 'jdn. von + Dat.', 'zwingen': 'jdn. zu + Dat.',
    'sich weigern': 'zu + Inf.', 'beitragen': 'zu + Dat.', 'sich vergnügen': 'mit + Dat.', 'enttäuschen': '', 'warnen': 'vor + Dat.',
    'Einfluss': 'auf + Akk.', 'Rücksicht': 'auf + Akk. nehmen', 'Bedarf': 'an + Dat.', 'Mangel': 'an + Dat.', 'Zweifel': 'an + Dat.',
    'Zugang': 'zu + Dat.', 'Voraussetzung': 'für + Akk.', 'Verantwortung': 'für + Akk. übernehmen', 'Beziehung': 'zu + Dat.',
    'Verhältnis': 'zu + Dat.', 'Vorwurf': 'jdm. einen Vorwurf machen', 'Verfügung': 'zur Verfügung stehen / stellen',
    'Bescheid': 'jdm. Bescheid sagen / geben', 'Rabatt': 'auf + Akk.', 'Auskunft': 'über + Akk. geben', 'Zusammenhang': 'mit + Dat.',
    'Anspruch': 'auf + Akk.', 'Absicht': 'die Absicht haben, … zu', 'Gelegenheit': 'zu + Dat.', 'Auftrag': 'im Auftrag von',
    'berücksichtigen': '', 'sich verlassen': 'auf + Akk.', 'verlassen': 'sich ~ auf + Akk. (믿다)', 'ankommen': 'es kommt auf + Akk. an (달려 있다)',
    'bestehen': 'auf + Dat. (고집하다) / aus + Dat. (구성되다)', 'führen': 'zu + Dat. (결과로 이어지다)', 'erinnern': 'an + Akk.',
    'beschränken': 'sich ~ auf + Akk.', 'begründen': '', 'versorgen': 'jdn. mit + Dat.', 'betreuen': '',
}
GOV = {k: v for k, v in GOV.items() if v}

# 뜻 보완 (원문 뜻이 좁거나 표기가 불완전한 것)
KO_FIX = {
    'Herd': '(부엌) 레인지, 화덕',
    'vermitteln': '중개하다; (지식·가치를) 전달하다',
    'Umgang': '교제; (mit etw.) 다루는 방식',
    'Prospekt': '(광고) 안내 책자',
    'um zu': '~하기 위하여 (um … zu + Inf.)',
    'sowohl als auch': 'A뿐만 아니라 B도 (sowohl A als auch B)',
    'weder noch': 'A도 B도 아닌 (weder A noch B)',
    'soviel': '~하는 한 (soviel ich weiß: 내가 아는 한)',
    'Gehalt': '급여 (der Gehalt: 함유량)',
    'Angehörige': '가족(친족), 소속원',
    'Pension': '연금; 민박, 펜션',
    'Heim': '집; (보호) 시설',
    'berufen': '임명하다; (sich ~ auf) 근거로 들다',
    'Lokal': '식당, 술집',
    'Wirt': '(식당·숙소) 주인',
    'eben': '평평한; 바로, 방금',
    'Verfügung': '처분; zur Verfügung stehen 이용할 수 있다',
    'Nachwuchs': '후계 인력, 신진; 자녀',
    'Bescheid': '통지, 결정 통보; Bescheid sagen 알려 주다',
    'Mahnung': '독촉(장)',
    'umgehen': '(mit) 다루다; 우회하다, 피하다',
    'überziehen': '(계좌를) 초과 인출하다; 덮어씌우다',
    'Anlage': '시설, 설비; (편지의) 첨부',
    # 독립 검토 반영
    'treiben': '몰다; (운동·장사 등을) 하다 (Sport treiben)',
    'offenbar': '보아하니, 분명히 ~인 듯',
    'jemals': '(의문·부정문에서) 한 번이라도, 일찍이',
    'Vorwahl': '지역번호; 예비 선거',
    'Fähre': '페리, 연락선',
    'Garderobe': '(외투) 보관소, 현관 옷걸이',
}
# 같은 단어가 두 뜻으로 분리·비분리 모두 쓰이는 경우의 주석
SEP_NOTE = {'umgehen': 'mit + Dat. 다루다 = 분리(geht … um) / 우회하다 = 비분리(umgeht)', 'überziehen': '계좌 초과 = 비분리 / 옷을 덧입다 = 분리'}
DISPLAY_FIX = {'um zu': 'um … zu', 'sowohl als auch': 'sowohl … als auch', 'weder noch': 'weder … noch'}

# 제외: 표준어가 아니거나 시험 대비와 거리가 먼 전문어
EXCLUDE = {
    'ausessen': '표준어는 aufessen. ausessen은 지역·구어 표현이라 제외',
    'Anatom': '해부학자. 전문 직업명이라 시험 대비 관련성이 낮아 제외',
    'Harn': '의학 용어(소변). 일상어 Urin만 남김',
    'Auswurf': '의학 용어(가래·배출물)라 제외',
}

# 우선순위 2 (생활·구체 어휘): 쓸모는 있지만 B2 시험 지문의 논지·안내문 이해와 거리가 있어 뒤로 배정
TIER2 = set("""Herd Nadel Geschirr Besteck Wolle Kamm Stempelkissen Zange Schüssel Locher Sack Mais Kanne Rind Kalb Rahm Speck Hefe
Mehl Mandel Essig Strumpf Windel Kittel Seife Streichholz Stoßstange Spritze Salbe Narkose Darm Knochen Muskel Zunge Magen Urin
Hagel Donner Rasen Förster Korn Getreide Tuch Garderobe Schublade Deckel Kiste Schachtel Beutel Mantel Steckdose Fernbedienung
Gewürz Zutat Aufkleber Nagel Loch Vorfahrt Fähre Wirbelsturm Eiweiß Dreck Staub Fleck
basteln reiten frittieren garnieren kneten würzen nähen naschen bohren lochen abheften hupen quietschen jucken husten schwitzen
beißen stechen fressen faulen stinken schütteln hageln schneien zaubern tauchen winken tippen sich schminken anschnallen gießen
färben abspülen zudrehen aufdrehen abdrehen umdrehen faulenzen wetten kippen festkleben erhitzen betäuben
knusprig klebrig köstlich chirurgisch eisfrei wasserdicht waagerecht senkrecht doof stumm blass roh bekömmlich kulinarisch
schlank hässlich glatt schief feucht""".replace(' ', ' ').split()) | {'sich schminken'}

NOT_VERB = {'ausgewogen': 'adj', 'daneben': 'adv', 'meinetwegen': 'adv', 'benommen': 'adj', 'nüchtern': 'adj', 'insofern': 'adv', 'eben': 'adv'}
KONJ = {'zwar', 'nämlich', 'solange', 'indem', 'sodass', 'jedoch', 'weshalb', 'statt', 'um zu', 'sowohl als auch', 'weder noch', 'soviel'}
ADV = set("""spätestens versehentlich ebenfalls übrigens selbstverständlich vorhin vorbei nebenbei voneinander jeweils zurzeit nachher nun
zuletzt hierher zunächst beinahe stündlich zufällig zumindest anschließend nirgends umgehend umsonst abwärts offenbar ausschließlich
einschließlich abschließend vorwärts höchstens ungefähr umgekehrt sowieso mittlerweile eher damals vermutlich vergeblich auseinander
jemals voraussichtlich""".split())

def pos_of(w):
    if w in NOT_VERB: return NOT_VERB[w]
    if w in KONJ: return 'konj'
    if w[0].isupper(): return 'n'
    if w in ADV: return 'adv'
    base = w.replace('sich ', '')
    if re.search(r'(en|ern|eln)$', base): return 'v'
    return 'adj'

def gender_of(w):
    if w in SPECIAL_GENDER: return SPECIAL_GENDER[w]
    if w in DER: return 'der'
    if w in DIE: return 'die'
    if w in DAS: return 'das'
    return None

words, review = [], []
for w, ko in W.items():
    if w in EXCLUDE:
        review.append({'de': w, 'action': 'excluded', 'why': EXCLUDE[w]}); continue
    pos = pos_of(w)
    e = {'id': w, 'de': DISPLAY_FIX.get(w, w), 'ko': KO_FIX.get(w, ko), 'pos': pos, 'src': 'wortkalr', 'tier': 2 if w in TIER2 else 1}
    if w in KO_FIX: review.append({'de': w, 'action': 'meaning', 'from': ko, 'to': KO_FIX[w]})
    if pos == 'n':
        g = gender_of(w)
        if not g: raise SystemExit(f'gender missing: {w}')
        e['g'] = g
    if pos == 'v' and w in SEPARABLE: e['sep'] = True
    if w in GOV: e['gov'] = GOV[w]
    if w in SEP_NOTE: e['note'] = SEP_NOTE[w]
    words.append(e)

# ── machbar 세트 B 핵심 어휘 추가 ──
lex = (ROOT / 'src/data/lexicon.ts').read_text(encoding='utf-8')
have = {e['id'] for e in words}
added = 0
pat = re.compile(r"^\s*([nvadkp])\('([^']+)',\s*'([^']*)'(?:,\s*'([^']*)')?", re.M)
POSMAP = {'n': 'n', 'v': 'v', 'a': 'adj', 'd': 'adv', 'k': 'konj', 'p': 'phr'}
for m in pat.finditer(lex):
    kind, lemma, a2, a3 = m.groups()
    ko = a3 if kind in 'nv' else a2
    if kind in 'nv' and a3 is None: continue
    bare = lemma
    g = None
    if kind == 'n':
        art = lemma.split(' ')[0]
        if art in ('der', 'die', 'das'):
            g, bare = art, lemma.split(' ', 1)[1]
        else:
            g = 'pl'
    # 같은 표제어(… 표기·뒤따르는 전치사 차이) 중복 방지: 'weder … noch' = 'weder noch', 'verzichten auf' = 'verzichten'
    norm = re.sub(r'\s+', ' ', bare.replace('…', ' ')).strip()
    head = re.sub(r' (auf|über|an|um|mit|von|zu|für|nach|vor|in|aus|bei|unter|gegen)$', '', norm)
    if norm in have or head in have:
        review.append({'de': bare, 'action': 'duplicate-skipped', 'why': 'wortkalr 표제어와 같은 단어'}); continue
    have.add(bare)
    e = {'id': bare, 'de': bare, 'ko': ko, 'pos': POSMAP[kind], 'src': 'machbar', 'tier': 1}
    if g: e['g'] = g
    if kind == 'p' and lemma == 'den Anschluss verpassen': e['ko'] = '연결편을 놓치다; (비유) 뒤처지다'
    if kind == 'v':
        sm = re.search(r"\{[^}]*separable:\s*true", lex[m.start():m.start() + 400].split('\n')[0])
        if sm: e['sep'] = True
    words.append(e)
    added += 1

# 학습 순서: 우선순위 1을 wortkalr 순서 사이에 machbar 어휘를 고르게 섞고, 우선순위 2는 뒤로
t1 = [e for e in words if e['tier'] == 1 and e['src'] == 'wortkalr']
mb = [e for e in words if e['src'] == 'machbar']
t2 = [e for e in words if e['tier'] == 2]
order, step = [], max(1, len(t1) // max(1, len(mb)))
mi = 0
for i, e in enumerate(t1):
    order.append(e)
    if (i + 1) % step == 0 and mi < len(mb):
        order.append(mb[mi]); mi += 1
order += mb[mi:] + t2
for i, e in enumerate(order): e['n'] = i + 1

ids = {e['id'] for e in order}
def clean_groups(kind):
    out = []
    for title, lst in G[kind].items():
        ws = [w for w in dict.fromkeys(lst) if w in ids]
        if len(ws) >= 2: out.append({'title': title, 'words': ws})
        else: review.append({'de': title, 'action': 'group-dropped', 'why': f'{kind} 묶음에 남은 단어가 2개 미만'})
    return out

out = {
    'meta': {
        'wortkalrTotal': len(W), 'excluded': len(EXCLUDE), 'fromWortkalr': len(W) - len(EXCLUDE),
        'fromMachbar': added, 'total': len(order), 'tier1': sum(e['tier'] == 1 for e in order), 'tier2': len(t2),
    },
    'words': order,
    'formGroups': clean_groups('형태'),
    'meaningGroups': clean_groups('의미'),
    'review': review,
}
dst = ROOT / 'src/data/vocab/words.json'
dst.parent.mkdir(parents=True, exist_ok=True)
dst.write_text(json.dumps(out, ensure_ascii=False, separators=(',', ':')), encoding='utf-8')
print(json.dumps(out['meta'], ensure_ascii=False), 'groups', len(out['formGroups']), len(out['meaningGroups']))
