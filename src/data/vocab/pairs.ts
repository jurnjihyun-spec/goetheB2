// 의미가 비슷한 표현 비교 (Round 4). 직접 작성·검토.
// rel: same = 대부분의 문맥에서 바꿔 쓸 수 있음 / close = 비슷하지만 쓰임·격식이 다름 / differs = 비슷해 보이지만 뜻이 다름(시험 함정)
export interface ExprPair {
  a: string
  b: string
  rel: 'same' | 'close' | 'differs'
  note: string
  ex?: string
}

export const EXPR_PAIRS: ExprPair[] = [
  { a: 'zur Verfügung stehen', b: 'verfügbar sein', rel: 'same', note: '둘 다 "이용할 수 있다". Lesen Teil 5 안내문에 자주 나온다.', ex: 'Die Räume stehen ab 8 Uhr zur Verfügung. = Die Räume sind ab 8 Uhr verfügbar.' },
  { a: 'etw. voraussetzen', b: 'etw. ist erforderlich', rel: 'same', note: '주어가 바뀐다: 일자리가 경험을 voraussetzen = 경험이 erforderlich.', ex: 'Die Stelle setzt Erfahrung voraus. = Erfahrung ist erforderlich.' },
  { a: 'vermutlich', b: 'wahrscheinlich', rel: 'same', note: '둘 다 "아마". 확신의 정도도 비슷하다.' },
  { a: 'umgehend', b: 'sofort', rel: 'same', note: 'umgehend는 공문·업무 편지에서 쓰는 격식 표현.' },
  { a: 'untersagen', b: 'verbieten', rel: 'same', note: 'untersagen은 규정·공문에서 쓰는 격식 표현.', ex: 'Das Rauchen ist untersagt. = Rauchen ist verboten.' },
  { a: 'erforderlich', b: 'notwendig / nötig', rel: 'same', note: '세 단어 모두 "필요한". erforderlich가 가장 격식 있다.' },
  { a: 'jdm. Bescheid sagen', b: 'jdn. informieren', rel: 'same', note: 'Bescheid sagen은 구어, informieren은 중립적.' },
  { a: 'etw. in Betracht ziehen', b: 'etw. erwägen', rel: 'close', note: '둘 다 "고려하다". erwägen은 더 문어적이고, 실제로 할지 따져 본다는 느낌이 강하다.' },
  { a: 'sich zu etw. entschließen', b: 'sich für etw. entscheiden', rel: 'close', note: 'entschließen은 오래 고민한 끝에 결심하는 느낌. 전치사가 다르다(zu / für).' },
  { a: 'zunehmen', b: 'steigen', rel: 'close', note: '수·양이 늘 때는 바꿔 쓸 수 있다. 몸무게가 늘 때는 zunehmen만 쓴다.' },
  { a: 'zurückgehen', b: 'sinken / abnehmen', rel: 'close', note: '수치가 줄어든다는 뜻으로 바꿔 쓴다. Hören 보도문에서 자주 바꿔 말한다.' },
  { a: 'etw. fördern', b: 'etw. unterstützen', rel: 'close', note: 'fördern은 장기적으로 키우고 촉진하는 지원(Förderprogramm), unterstützen은 더 넓은 "돕다".' },
  { a: 'genehmigen', b: 'erlauben', rel: 'close', note: 'genehmigen은 관청·기관의 공식 승인. 개인 사이의 허락에는 erlauben을 쓴다.' },
  { a: 'ständig', b: 'immer wieder', rel: 'close', note: 'ständig = 끊임없이(계속), immer wieder = 반복해서(여러 번). 의견 문항에서 정도 차이가 함정이 된다.' },
  { a: 'eine Rolle spielen', b: 'wichtig sein', rel: 'close', note: 'eine große/keine Rolle spielen처럼 정도를 붙여 쓴다.' },
  { a: 'sich lohnen', b: 'es bringt etwas', rel: 'close', note: '"할 가치가 있다". es bringt (wenig/viel)은 구어.' },
  { a: 'erhalten', b: 'bekommen / kriegen', rel: 'close', note: '뜻은 같고 격식이 다르다: erhalten(공문) > bekommen(중립) > kriegen(구어). erhalten에는 "유지하다" 뜻도 있다.' },
  { a: 'auf etw. verzichten', b: 'etw. nicht in Anspruch nehmen', rel: 'close', note: '서비스·권리·혜택을 쓰지 않는다는 문맥에서만 겹친다. verzichten은 더 넓게 "포기하다, 없이 지내다".', ex: 'Ich verzichte auf die Beratung. ≈ Ich nehme die Beratung nicht in Anspruch.' },
  { a: 'etw. ablehnen', b: 'etw. nicht annehmen', rel: 'close', note: '제안·초대를 거절할 때는 같다. eine Idee ablehnen(반대하다)은 nicht annehmen으로 바꿀 수 없다.' },
  { a: 'jdm. kündigen', b: 'jdn. entlassen', rel: 'close', note: '회사가 직원에게 kündigen = entlassen(해고). 직원이 kündigen하면 스스로 그만두는 것이라 관점에 주의.' },
  { a: 'sich um jdn. kümmern', b: 'sich um jdn. sorgen', rel: 'differs', note: 'kümmern = 돌보다, sorgen = 걱정하다. 전치사가 같아 헷갈린다.' },
  { a: 'einen Termin verschieben', b: 'einen Termin absagen', rel: 'differs', note: 'verschieben = 미루다(다시 잡음), absagen = 취소하다. Hören Teil 1 음성 메시지의 단골 함정.' },
  { a: 'ausfallen', b: 'sich verspäten / sich verzögern', rel: 'differs', note: 'ausfallen = 운행·수업이 없어짐, sich verspäten = 늦어짐. 안내 방송 문제에서 자주 섞인다.' },
  { a: 'etw. vorschreiben', b: 'etw. empfehlen', rel: 'differs', note: 'vorschreiben = 규정으로 정하다(의무), empfehlen = 권하다. Lesen Teil 5 규정문의 함정.' },
  { a: 'unverbindlich', b: 'kostenlos', rel: 'differs', note: 'unverbindlich = 구속력·의무 없음, kostenlos = 무료. 광고 문구에서 함께 나와 헷갈린다.' },
]
