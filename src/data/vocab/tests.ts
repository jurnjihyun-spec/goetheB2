// Round 4 v2: 어휘 성취 테스트 문항 (객관식, 타이핑 없음)
// - 유사 형태 어휘(form): 문맥 속 빈칸에 알맞은 단어. 보기는 같은 어근·형태 그룹(words.json formGroups)에서 고른다.
// - 패러프레이즈(para): 독일어 문장과 가장 가까운 독일어 표현.
// 원칙
// - 단어 뜻은 words.json(machbar·wortkalr 데이터)에 있는 뜻만 쓴다. 해설의 보기 뜻은 화면에서 words.json으로 붙인다.
// - opts[0]이 정답. 화면에서는 정답 위치가 한쪽으로 몰리지 않게 섞는다(lib/vtest.ts).
// - ids: 보기와 관련된 words.json 단어 id. 틀리면 이 단어들이 복습 대상이 된다(ids[0] = 핵심 단어).
// - 검토: 정답이 하나인지, 오답이 문법적으로 들어갈 수는 있어도 문맥상 틀린지, 문장이 자연스러운지 제작자가 직접 확인했다(자체 검토).
//   원어민·전문가 검수는 아니다. 검토 기록은 docs/round4/iteration-after-idi.md.

export interface FormItem {
  id: string
  /** 빈칸은 ___ */
  s: string
  /** 문장 뜻 (한국어) */
  ko: string
  /** opts[i] 에 해당하는 words.json id */
  ids: string[]
  opts: string[]
  /** 정답 쓰임 설명 */
  note: string
}

export interface ParaItem {
  id: string
  s: string
  /** 문장에서 강조할 표현 */
  key: string
  opts: string[]
  /** 관련 words.json id (ids[0] = 핵심) */
  ids: string[]
  expl: string
}

export const FORM_ITEMS: FormItem[] = [
  { id: 'F01', s: 'Ich muss noch schnell Geld am Automaten ___.', ko: '자동인출기에서 돈을 빨리 뽑아야 해요.', ids: ['abheben', 'aufheben', 'anheben', 'beheben'], opts: ['abheben', 'aufheben', 'anheben', 'beheben'], note: 'Geld abheben = (계좌·ATM에서) 돈을 인출하다.' },
  { id: 'F02', s: 'Der Techniker konnte den Fehler schnell ___.', ko: '기술자가 오류를 빨리 해결했어요.', ids: ['beheben', 'abheben', 'anheben', 'aufheben'], opts: ['beheben', 'abheben', 'anheben', 'aufheben'], note: 'einen Fehler / ein Problem beheben = 오류·문제를 해결하다.' },
  { id: 'F03', s: 'Die Gebühren werden ab Januar um fünf Prozent ___.', ko: '수수료가 1월부터 5% 오릅니다.', ids: ['anheben', 'beheben', 'abheben', 'aufheben'], opts: ['angehoben', 'behoben', 'abgehoben', 'aufgehoben'], note: 'Preise / Gebühren anheben = 가격·요금을 올리다. "um fünf Prozent"가 단서.' },
  { id: 'F04', s: 'Das Forschungsprojekt wird von der EU mit zwei Millionen Euro ___.', ko: '그 연구 프로젝트는 EU에서 200만 유로를 지원받아요.', ids: ['fördern', 'fordern', 'erfordern', 'anfordern'], opts: ['gefördert', 'gefordert', 'erfordert', 'angefordert'], note: 'fördern(ö) = 지원하다. fordern(o) = 요구하다와 모음 하나 차이.' },
  { id: 'F05', s: 'Der Lehrer hat die Schüler ___, leise zu sein.', ko: '선생님이 학생들에게 조용히 하라고 했어요.', ids: ['auffordern', 'fördern', 'erfordern', 'anfordern'], opts: ['aufgefordert', 'gefördert', 'erfordert', 'angefordert'], note: 'jdn. auffordern, etw. zu tun = 누구에게 ~하라고 촉구하다. 사람 + zu 부정사가 단서.' },
  { id: 'F06', s: 'Sie können die Unterlagen per E-Mail bei uns ___.', ko: '서류는 이메일로 저희에게 요청하실 수 있어요.', ids: ['anfordern', 'fördern', 'erfordern', 'auffordern'], opts: ['anfordern', 'fördern', 'erfordern', 'auffordern'], note: 'Unterlagen / Informationen anfordern = 서류·정보를 (보내 달라고) 요청하다.' },
  { id: 'F07', s: 'Alle Teilnehmer müssen die Abgabefrist ___.', ko: '모든 참가자는 제출 기한을 지켜야 해요.', ids: ['einhalten', 'enthalten', 'erhalten', 'behalten'], opts: ['einhalten', 'enthalten', 'erhalten', 'behalten'], note: 'eine Frist / Regeln einhalten = 기한·규칙을 지키다.' },
  { id: 'F08', s: 'Achtung: Dieses Produkt ___ Nüsse.', ko: '주의: 이 제품에는 견과류가 들어 있어요.', ids: ['enthalten', 'erhalten', 'behalten', 'festhalten'], opts: ['enthält', 'erhält', 'behält', 'hält fest'], note: 'etw. enthalten = ~을 포함하다(성분이 들어 있다).' },
  { id: 'F09', s: 'Sie ___ in den nächsten Tagen eine Bestätigung per E-Mail.', ko: '며칠 안에 이메일로 확인 메일을 받으실 거예요.', ids: ['erhalten', 'enthalten', 'einhalten', 'behalten'], opts: ['erhalten', 'enthalten', 'einhalten', 'behalten'], note: 'eine Bestätigung erhalten = 확인을 받다 (bekommen보다 격식 있는 말).' },
  { id: 'F10', s: 'Die Ergebnisse der Besprechung wurden im Protokoll ___.', ko: '회의 결과는 회의록에 기록되었어요.', ids: ['festhalten', 'einhalten', 'enthalten', 'behalten'], opts: ['festgehalten', 'eingehalten', 'enthalten', 'behalten'], note: 'etw. (schriftlich) festhalten = 기록해 두다.' },
  { id: 'F11', s: 'Im Museum werden zurzeit Bilder von Paul Klee ___.', ko: '박물관에서 지금 파울 클레의 그림을 전시하고 있어요.', ids: ['ausstellen', 'einstellen', 'herstellen', 'zustellen'], opts: ['ausgestellt', 'eingestellt', 'hergestellt', 'zugestellt'], note: 'Bilder ausstellen = 그림을 전시하다. (Zeugnis ausstellen = 증명서를 발급하다)' },
  { id: 'F12', s: 'Die Firma will im Frühjahr zehn neue Mitarbeiter ___.', ko: '회사는 봄에 새 직원 10명을 채용하려고 해요.', ids: ['einstellen', 'ausstellen', 'herstellen', 'zustellen'], opts: ['einstellen', 'ausstellen', 'herstellen', 'zustellen'], note: 'Mitarbeiter einstellen = 직원을 채용하다.' },
  { id: 'F13', s: 'In dieser Fabrik werden Ersatzteile für Autos ___.', ko: '이 공장에서는 자동차 부품을 만들어요.', ids: ['herstellen', 'ausstellen', 'einstellen', 'zustellen'], opts: ['hergestellt', 'ausgestellt', 'eingestellt', 'zugestellt'], note: 'etw. herstellen = 제조하다. "in dieser Fabrik"이 단서.' },
  { id: 'F14', s: 'Der Postbote hat das Paket heute Vormittag ___.', ko: '집배원이 오늘 오전에 소포를 배달했어요.', ids: ['zustellen', 'herstellen', 'ausstellen', 'einstellen'], opts: ['zugestellt', 'hergestellt', 'ausgestellt', 'eingestellt'], note: 'ein Paket zustellen = 소포를 배달하다.' },
  { id: 'F15', s: 'Bis Freitag muss ich noch einen Bericht ___.', ko: '금요일까지 보고서를 작성해야 해요.', ids: ['erstellen', 'zustellen', 'einstellen', 'herstellen'], opts: ['erstellen', 'zustellen', 'einstellen', 'herstellen'], note: 'einen Bericht / Plan erstellen = 보고서·계획을 작성하다. herstellen은 물건을 만들 때.' },
  { id: 'F16', s: 'Wegen der Grippewelle hat die Schule besondere ___ ergriffen.', ko: '독감 유행 때문에 학교가 특별 조치를 취했어요.', ids: ['Maßnahme', 'Ausnahme', 'Einnahme', 'Zunahme'], opts: ['Maßnahmen', 'Ausnahmen', 'Einnahmen', 'Zunahmen'], note: 'Maßnahmen ergreifen = 조치를 취하다.' },
  { id: 'F17', s: 'Normalerweise ist Essen im Kursraum verboten, aber heute machen wir eine ___.', ko: '보통 강의실에서 음식은 금지지만 오늘은 예외로 해요.', ids: ['Ausnahme', 'Maßnahme', 'Einnahme', 'Zunahme'], opts: ['Ausnahme', 'Maßnahme', 'Einnahme', 'Zunahme'], note: 'eine Ausnahme machen = 예외로 하다.' },
  { id: 'F18', s: 'Der Verein finanziert sich vor allem über die ___ aus Mitgliedsbeiträgen.', ko: '그 협회는 주로 회비 수입으로 운영돼요.', ids: ['Einnahme', 'Ausnahme', 'Maßnahme', 'Annahme'], opts: ['Einnahmen', 'Ausnahmen', 'Maßnahmen', 'Annahmen'], note: 'Einnahmen (복수) = 수입. sich über etw. finanzieren = ~으로 재원을 마련하다.' },
  { id: 'F19', s: 'Kannst du mir helfen, diesen Brief ins Deutsche zu ___?', ko: '이 편지를 독일어로 번역하는 것 좀 도와줄래?', ids: ['übersetzen', 'ersetzen', 'besetzen', 'voraussetzen'], opts: ['übersetzen', 'ersetzen', 'besetzen', 'voraussetzen'], note: 'etw. ins Deutsche übersetzen = 독일어로 번역하다.' },
  { id: 'F20', s: 'Ist dieser Platz noch frei? – Nein, tut mir leid, er ist schon ___.', ko: '이 자리 비었나요? – 아니요, 죄송해요. 이미 자리가 있어요.', ids: ['besetzen', 'ersetzen', 'übersetzen', 'voraussetzen'], opts: ['besetzt', 'ersetzt', 'übersetzt', 'vorausgesetzt'], note: 'besetzt = (자리·전화가) 차 있는, 사용 중인.' },
  { id: 'F21', s: 'Die alte Heizung wurde durch ein modernes Gerät ___.', ko: '낡은 난방기를 최신 기기로 바꿨어요.', ids: ['ersetzen', 'besetzen', 'übersetzen', 'voraussetzen'], opts: ['ersetzt', 'besetzt', 'übersetzt', 'vorausgesetzt'], note: 'A durch B ersetzen = A를 B로 대체하다.' },
  { id: 'F22', s: 'Für die Klassenfahrt suchen wir noch eine günstige ___ in der Nähe von Berlin.', ko: '수학여행을 위해 베를린 근처의 저렴한 숙소를 찾고 있어요.', ids: ['Unterkunft', 'Auskunft', 'Ankunft', 'Herkunft'], opts: ['Unterkunft', 'Auskunft', 'Ankunft', 'Herkunft'], note: 'Unterkunft = 숙소.' },
  { id: 'F23', s: 'Am Schalter bekommen Sie ___ über die Abfahrtszeiten.', ko: '창구에서 출발 시간 안내를 받을 수 있어요.', ids: ['Auskunft', 'Unterkunft', 'Ankunft', 'Herkunft'], opts: ['Auskunft', 'Unterkunft', 'Ankunft', 'Herkunft'], note: 'Auskunft über etw. = ~에 대한 정보·안내.' },
  { id: 'F24', s: 'Nach unserer ___ am Bahnhof fahren wir direkt ins Hotel.', ko: '역에 도착하면 바로 호텔로 가요.', ids: ['Ankunft', 'Auskunft', 'Unterkunft', 'Herkunft'], opts: ['Ankunft', 'Auskunft', 'Unterkunft', 'Herkunft'], note: 'Ankunft = 도착. "nach unserer ... am Bahnhof"가 단서.' },
  { id: 'F25', s: 'Am Anfang ist es oft schwer, mit einer neuen Software ___.', ko: '처음에는 새 소프트웨어를 잘 다루기가 어려울 때가 많아요.', ids: ['zurechtkommen', 'ankommen', 'aufkommen', 'entgegenkommen'], opts: ['zurechtzukommen', 'anzukommen', 'aufzukommen', 'entgegenzukommen'], note: 'mit etw. zurechtkommen = ~을 잘 해내다, 적응해서 다루다.' },
  { id: 'F26', s: 'Der Großvater hat seinen Enkeln ein Haus ___.', ko: '할아버지가 손주들에게 집을 남겼어요.', ids: ['hinterlassen', 'verlassen', 'unterlassen', 'veranlassen'], opts: ['hinterlassen', 'verlassen', 'unterlassen', 'veranlasst'], note: 'jdm. etw. hinterlassen = (죽거나 떠나면서) 남기다.' },
  { id: 'F27', s: 'Das ___ der Baustelle ist für Unbefugte verboten.', ko: '관계자 외 공사장 출입 금지.', ids: ['betreten', 'vertreten', 'auftreten', 'treten'], opts: ['Betreten', 'Vertreten', 'Auftreten', 'Treten'], note: 'betreten = (장소에) 들어가다. 표지판 표현 "Betreten verboten".' },
  { id: 'F28', s: 'Frau Müller ist diese Woche krank. Herr Weber ___ sie.', ko: '뮐러 씨가 이번 주에 아파서 베버 씨가 대신 일해요.', ids: ['vertreten', 'betreten', 'auftreten', 'treten'], opts: ['vertritt', 'betritt', 'tritt auf', 'tritt'], note: 'jdn. vertreten = 대리하다.' },
  { id: 'F29', s: 'Sie hat die Prüfung schon beim ersten Versuch ___.', ko: '그녀는 첫 시도에 시험에 합격했어요.', ids: ['bestehen', 'entstehen', 'feststehen', 'aufstehen'], opts: ['bestanden', 'entstanden', 'festgestanden', 'aufgestanden'], note: 'eine Prüfung bestehen = 시험에 합격하다.' },
  { id: 'F30', s: 'Durch den Sturm ist ein großer Schaden ___.', ko: '폭풍으로 큰 피해가 생겼어요.', ids: ['entstehen', 'bestehen', 'feststehen', 'aufstehen'], opts: ['entstanden', 'bestanden', 'festgestanden', 'aufgestanden'], note: 'entstehen = 생기다, 발생하다 (sein 완료).' },
  { id: 'F31', s: 'Er hat ___, dass er den Fehler gemacht hat.', ko: '그는 자기가 실수했다고 인정했어요.', ids: ['zugeben', 'ausgeben', 'aufgeben', 'weitergeben'], opts: ['zugegeben', 'ausgegeben', 'aufgegeben', 'weitergegeben'], note: 'zugeben, dass … = …라고 인정하다.' },
  { id: 'F32', s: 'Für Kleidung hat sie letzten Monat zu viel Geld ___.', ko: '그녀는 지난달 옷에 돈을 너무 많이 썼어요.', ids: ['ausgeben', 'zugeben', 'aufgeben', 'weitergeben'], opts: ['ausgegeben', 'zugegeben', 'aufgegeben', 'weitergegeben'], note: 'Geld für etw. ausgeben = ~에 돈을 쓰다.' },
  { id: 'F33', s: 'Nach zehn Jahren hat er das Rauchen endlich ___.', ko: '10년 만에 그는 마침내 담배를 끊었어요.', ids: ['aufgeben', 'ausgeben', 'zugeben', 'weitergeben'], opts: ['aufgegeben', 'ausgegeben', 'zugegeben', 'weitergegeben'], note: 'etw. aufgeben = 포기하다, (습관을) 끊다.' },
  { id: 'F34', s: 'Die Umfrage wurde im März unter 500 Studierenden ___.', ko: '설문조사는 3월에 대학생 500명을 대상으로 실시됐어요.', ids: ['durchführen', 'einführen', 'aufführen', 'führen'], opts: ['durchgeführt', 'eingeführt', 'aufgeführt', 'geführt'], note: 'eine Umfrage / ein Projekt durchführen = 실시하다.' },
  { id: 'F35', s: 'Die Stadt will im nächsten Jahr ein neues Parksystem ___.', ko: '시는 내년에 새 주차 제도를 도입하려고 해요.', ids: ['einführen', 'durchführen', 'aufführen', 'führen'], opts: ['einführen', 'durchführen', 'aufführen', 'führen'], note: 'ein System / eine Regel einführen = 제도·규칙을 도입하다.' },
  { id: 'F36', s: 'Wir haben unsere neue Wohnung gemütlich ___.', ko: '새 집을 아늑하게 꾸몄어요.', ids: ['einrichten', 'anrichten', 'ausrichten', 'berichten'], opts: ['eingerichtet', 'angerichtet', 'ausgerichtet', 'berichtet'], note: 'eine Wohnung einrichten = 집을 (가구로) 꾸미다.' },
  { id: 'F37', s: 'Das Unwetter hat in der Region große Schäden ___.', ko: '악천후가 그 지역에 큰 피해를 입혔어요.', ids: ['anrichten', 'einrichten', 'ausrichten', 'berichten'], opts: ['angerichtet', 'eingerichtet', 'ausgerichtet', 'berichtet'], note: 'Schaden anrichten = 피해를 입히다(야기하다).' },
]

export const PARA_ITEMS: ParaItem[] = [
  { id: 'P01', s: 'Die Teilnehmer müssen auf zusätzliche Unterstützung verzichten.', key: 'verzichten', ids: ['verzichten', 'Anspruch', 'anfordern', 'Verfügung'],
    opts: ['ohne zusätzliche Hilfe auskommen', 'zusätzliche Hilfe in Anspruch nehmen', 'weitere Unterstützung anfordern', 'zusätzliche Hilfe zur Verfügung stellen'],
    expl: 'auf etw. verzichten = ~ 없이 지내다, 포기하다. 즉 추가 도움 없이 해내야 한다. in Anspruch nehmen(이용하다)·anfordern(요청하다)·zur Verfügung stellen(제공하다)은 모두 도움을 받거나 주는 쪽이라 반대예요.' },
  { id: 'P02', s: 'Der Seminarraum steht allen Mitarbeitern zur Verfügung.', key: 'zur Verfügung', ids: ['Verfügung'],
    opts: ['Alle Mitarbeiter dürfen den Seminarraum nutzen.', 'Der Seminarraum ist für Mitarbeiter gesperrt.', 'Die Mitarbeiter müssen den Seminarraum selbst einrichten.', 'Der Seminarraum gehört einem einzelnen Mitarbeiter.'],
    expl: 'jdm. zur Verfügung stehen = 누가 이용할 수 있다. 모든 직원이 그 방을 쓸 수 있다는 뜻이에요.' },
  { id: 'P03', s: 'Für die Anmeldung ist ein gültiger Ausweis erforderlich.', key: 'erforderlich', ids: ['erforderlich', 'notwendig', 'Voraussetzung'],
    opts: ['Ohne gültigen Ausweis kann man sich nicht anmelden.', 'Bei der Anmeldung braucht man keinen Ausweis.', 'Bei der Anmeldung bekommt man einen neuen Ausweis.', 'Ein Ausweis wird nur empfohlen.'],
    expl: 'erforderlich = 필요한, 필수인(notwendig). 신분증이 없으면 등록할 수 없다는 뜻이에요. "empfohlen(권장)"은 필수가 아니라서 달라요.' },
  { id: 'P04', s: 'Das Fotografieren ist im Museum untersagt.', key: 'untersagt', ids: ['untersagen', 'verbieten'],
    opts: ['Im Museum darf man nicht fotografieren.', 'Im Museum darf man nur ohne Blitz fotografieren.', 'Fotos sind im Museum ausdrücklich erwünscht.', 'Für Fotos muss man im Museum extra bezahlen.'],
    expl: 'untersagen = 금지하다(verbieten). 공지·규정문에 자주 나오는 격식 있는 말이에요.' },
  { id: 'P05', s: 'Bitte antworten Sie umgehend.', key: 'umgehend', ids: ['umgehend'],
    opts: ['Bitte antworten Sie so schnell wie möglich.', 'Bitte antworten Sie ausführlich.', 'Bitte antworten Sie schriftlich.', 'Bitte antworten Sie bis Ende des Monats.'],
    expl: 'umgehend = 즉시, 지체 없이. "so schnell wie möglich"와 같아요.' },
  { id: 'P06', s: 'Das Probetraining im Fitnessstudio ist unverbindlich.', key: 'unverbindlich', ids: ['unverbindlich', 'Pflicht'],
    opts: ['Nach dem Probetraining muss man sich nicht anmelden.', 'Nach dem Probetraining muss man einen Vertrag abschließen.', 'Das Probetraining kostet extra.', 'Das Probetraining kann man nicht absagen.'],
    expl: 'unverbindlich = 구속력 없는, 의무가 생기지 않는. 체험 후 꼭 가입할 필요가 없다는 뜻이에요.' },
  { id: 'P07', s: 'Die Sitzung wird auf nächsten Montag verschoben.', key: 'verschoben', ids: ['verschieben', 'verlegen', 'ausfallen'],
    opts: ['Die Sitzung findet an einem anderen Tag statt.', 'Die Sitzung fällt ganz aus.', 'Die Sitzung dauert länger als geplant.', 'Die Sitzung findet in einem anderen Raum statt.'],
    expl: 'etw. auf + 날짜 verschieben = 날짜를 미루다. 취소(ausfallen)가 아니라 다른 날에 열려요. 장소를 옮기는 것은 verlegen에 가까워요.' },
  { id: 'P08', s: 'Der Kurs fällt heute wegen Krankheit aus.', key: 'fällt … aus', ids: ['ausfallen', 'verschieben'],
    opts: ['Der Kurs findet heute nicht statt.', 'Der Kurs beginnt heute später.', 'Der Kurs findet heute in einem anderen Raum statt.', 'Der Kurs ist heute kürzer als sonst.'],
    expl: 'ausfallen = (수업·행사가) 취소되다, 열리지 않다.' },
  { id: 'P09', s: 'Es gibt eine deutliche Zunahme an Online-Bestellungen.', key: 'Zunahme', ids: ['Zunahme', 'Abnahme'],
    opts: ['Es wird viel mehr online bestellt als früher.', 'Es wird weniger online bestellt als früher.', 'Online-Bestellungen sind gleich geblieben.', 'Online-Bestellungen werden bald eingestellt.'],
    expl: 'Zunahme = 증가 (↔ Abnahme 감소). 온라인 주문이 눈에 띄게 늘었다는 뜻이에요.' },
  { id: 'P10', s: 'Die Stadt hat den Bau des Spielplatzes genehmigt.', key: 'genehmigt', ids: ['genehmigen', 'Genehmigung', 'ablehnen'],
    opts: ['Die Stadt hat erlaubt, den Spielplatz zu bauen.', 'Die Stadt hat den Bau des Spielplatzes abgelehnt.', 'Die Stadt hat den Bau des Spielplatzes verschoben.', 'Die Stadt baut den Spielplatz selbst.'],
    expl: 'genehmigen = (공식적으로) 승인하다, 허가하다. ablehnen(거절하다)은 반대예요.' },
  { id: 'P11', s: 'Ein Besuch der neuen Ausstellung lohnt sich.', key: 'lohnt sich', ids: ['sich lohnen', 'lohnend'],
    opts: ['Es ist sinnvoll, die neue Ausstellung zu besuchen.', 'Die neue Ausstellung kostet viel Eintritt.', 'Die neue Ausstellung ist bald zu Ende.', 'Den Besuch muss man vorher anmelden.'],
    expl: 'sich lohnen = 가치가 있다, 할 만하다.' },
  { id: 'P12', s: 'Herr Braun kümmert sich um die neuen Kollegen.', key: 'kümmert sich', ids: ['sich kümmern', 'betreuen', 'ersetzen', 'einstellen'],
    opts: ['Herr Braun betreut die neuen Kollegen.', 'Herr Braun macht sich Sorgen um die neuen Kollegen.', 'Herr Braun ersetzt die neuen Kollegen.', 'Herr Braun stellt die neuen Kollegen ein.'],
    expl: 'sich um jdn. kümmern = 돌보다, 챙기다(betreuen). "sich Sorgen machen um"은 걱정하다라서 뜻이 달라요.' },
  { id: 'P13', s: 'Die Firma hat ihm zum Monatsende gekündigt.', key: 'gekündigt', ids: ['kündigen', 'Entlassung', 'aufgeben', 'einstellen'],
    opts: ['Er verliert zum Monatsende seine Stelle bei der Firma.', 'Er hat seine Stelle selbst aufgegeben.', 'Er wurde zum Monatsende befördert.', 'Er wurde zum Monatsende neu eingestellt.'],
    expl: 'jdm. kündigen = (회사가) 누구를 해고하다. 회사가 주어이므로 본인이 그만둔 것(aufgeben)이 아니에요.' },
  { id: 'P14', s: 'Die Stiftung fördert junge Künstlerinnen und Künstler.', key: 'fördert', ids: ['fördern', 'unterstützen', 'fordern'],
    opts: ['Die Stiftung unterstützt junge Künstlerinnen und Künstler.', 'Die Stiftung fordert viel von jungen Künstlerinnen und Künstlern.', 'Die Stiftung sucht junge Künstlerinnen und Künstler.', 'Die Stiftung kritisiert junge Künstlerinnen und Künstler.'],
    expl: 'fördern(ö) = 지원하다(unterstützen). fordern(o, 요구하다)과 헷갈리기 쉬워요.' },
  { id: 'P15', s: 'Sie lehnte das Jobangebot ab.', key: 'lehnte … ab', ids: ['ablehnen', 'Annahme'],
    opts: ['Sie hat das Jobangebot nicht angenommen.', 'Sie hat das Jobangebot sofort akzeptiert.', 'Sie hat selbst ein Jobangebot gemacht.', 'Sie hat um mehr Bedenkzeit gebeten.'],
    expl: 'ablehnen = 거절하다. 제안을 받아들이지(annehmen) 않았다는 뜻이에요.' },
  { id: 'P16', s: 'Laut Hausordnung ist es vorgeschrieben, den Müll zu trennen.', key: 'vorgeschrieben', ids: ['vorschreiben', 'Vorschrift'],
    opts: ['Die Bewohner müssen den Müll trennen.', 'Den Müll zu trennen wird nur empfohlen.', 'Es ist verboten, den Müll zu trennen.', 'Jeder darf selbst entscheiden, ob er den Müll trennt.'],
    expl: 'vorschreiben = (규정으로) 정하다. 규정상 해야 한다(müssen)는 뜻이에요. "empfohlen(권장)"과 구분하세요.' },
  { id: 'P17', s: 'Sie erhalten die Unterlagen in den nächsten Tagen per Post.', key: 'erhalten', ids: ['erhalten', 'zustellen', 'behalten'],
    opts: ['Die Unterlagen werden Ihnen per Post geschickt.', 'Sie müssen die Unterlagen per Post schicken.', 'Sie sollen die Unterlagen gut aufbewahren.', 'Die Unterlagen sind bei der Post verloren gegangen.'],
    expl: 'erhalten = 받다(bekommen). 서류를 우편으로 받게 된다는 뜻이에요. 보관하다는 behalten·aufbewahren이에요.' },
  { id: 'P18', s: 'Der Antrag muss bis zum 30. Juni eingereicht werden.', key: 'eingereicht', ids: ['einreichen', 'beantragen'],
    opts: ['Man muss den Antrag spätestens am 30. Juni abgeben.', 'Man bekommt den Antrag am 30. Juni zurück.', 'Der Antrag wird erst ab dem 30. Juni bearbeitet.', 'Ab dem 30. Juni kann man den Antrag stellen.'],
    expl: 'etw. einreichen = (서류를) 제출하다. "bis zum 30. Juni" = 6월 30일까지.' },
  { id: 'P19', s: 'Für Fragen zur Anmeldung ist Frau Klein zuständig.', key: 'zuständig', ids: ['zuständig'],
    opts: ['Frau Klein ist für Fragen zur Anmeldung verantwortlich.', 'Frau Klein hat selbst Fragen zur Anmeldung.', 'Frau Klein ist zurzeit nicht im Büro.', 'Frau Klein beantwortet keine Fragen zur Anmeldung.'],
    expl: 'für etw. zuständig sein = ~을 담당하다(verantwortlich sein).' },
  { id: 'P20', s: 'Bei der Planung müssen wir die Wünsche der Nachbarn berücksichtigen.', key: 'berücksichtigen', ids: ['berücksichtigen', 'Rücksicht', 'beachten', 'ablehnen'],
    opts: ['Bei der Planung müssen wir an die Wünsche der Nachbarn denken.', 'Bei der Planung müssen wir die Wünsche der Nachbarn ablehnen.', 'Bei der Planung müssen wir die Wünsche der Nachbarn aufschreiben.', 'Bei der Planung müssen die Nachbarn ihre Wünsche ändern.'],
    expl: 'berücksichtigen = 고려하다, 감안하다. 계획할 때 이웃의 바람을 염두에 둔다는 뜻이에요.' },
  { id: 'P21', s: 'Das Geld reicht für die Reise leider nicht aus.', key: 'reicht … aus', ids: ['ausreichen', 'genügen', 'ausgeben'],
    opts: ['Wir haben für die Reise zu wenig Geld.', 'Wir haben für die Reise mehr Geld als nötig.', 'Die Reise kostet gar nichts.', 'Wir haben das Geld für etwas anderes ausgegeben.'],
    expl: 'ausreichen = 충분하다(genügen). nicht ausreichen = 모자라다. 돈을 어디에 썼는지(ausgeben)는 문장에 없어요.' },
  { id: 'P22', s: 'Ich sage Ihnen morgen Bescheid.', key: 'Bescheid', ids: ['Bescheid'],
    opts: ['Ich informiere Sie morgen.', 'Ich besuche Sie morgen.', 'Ich frage Sie morgen um Erlaubnis.', 'Ich lade Sie morgen ein.'],
    expl: 'jdm. Bescheid sagen = 누구에게 알려 주다(informieren).' },
]
