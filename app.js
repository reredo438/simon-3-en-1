const buttonTestCode = `const byte BOTONS[] = {2, 3, 4, 5};
const char* COLORS[] = {"ROIG", "VERD", "GROC", "BLAU"};

void setup() {
  Serial.begin(9600);
  for (byte i = 0; i < 4; i++) pinMode(BOTONS[i], INPUT_PULLUP);
}

void loop() {
  for (byte i = 0; i < 4; i++) {
    if (digitalRead(BOTONS[i]) == LOW) {
      Serial.println(COLORS[i]);
      while (digitalRead(BOTONS[i]) == LOW) delay(10);
      delay(30); // antirebot senzill
    }
  }
}`;

const ledTestCode = `// Carrega este programa només després de validar:
// consum, resistència de base i pinout real de cada 2N2222.
const byte LEDS[] = {6, 7, 8, 9};

void setup() {
  for (byte i = 0; i < 4; i++) pinMode(LEDS[i], OUTPUT);
}

void loop() {
  for (byte i = 0; i < 4; i++) {
    digitalWrite(LEDS[i], HIGH);
    delay(500);
    digitalWrite(LEDS[i], LOW);
  }
}`;

const soundCode = `#include <SoftwareSerial.h>
#include <DFRobotDFPlayerMini.h>

SoftwareSerial mp3Serial(10, 11); // RX, TX d'Arduino
DFRobotDFPlayerMini player;

void setup() {
  Serial.begin(9600);
  mp3Serial.begin(9600);
  if (!player.begin(mp3Serial)) {
    Serial.println("DFPlayer no detectat");
    while (true) delay(1000);
  }
  player.volume(15); // escala 0–30; comença a volum moderat
  player.play(1);    // /mp3/0001.mp3
}
void loop() {}`;

const gameCode = `/* SIMON 3 EN 1 — base funcional v1
   Requereix cablejat VALIDAT abans de connectar eixides.
   Selector: substituïx MODE_PINS pel mapa de continuïtat real. */
const byte BTN[4] = {2,3,4,5};
const byte LED[4] = {6,7,8,9};
const byte START_PIN = 12;
const byte MODE_PINS[3] = {A0,A1,A2};

byte readMode(){
  for(byte i=0;i<3;i++) if(digitalRead(MODE_PINS[i])==LOW) return i+1;
  return 0;
}
int waitButton(unsigned long limit=5000){
  unsigned long t=millis();
  while(millis()-t<limit){
    for(byte i=0;i<4;i++) if(digitalRead(BTN[i])==LOW){
      while(digitalRead(BTN[i])==LOW) delay(5); return i;
    }
  } return -1;
}
void flash(byte n,int ms=300){digitalWrite(LED[n],HIGH);delay(ms);digitalWrite(LED[n],LOW);}

void memoryGame(){
  byte seq[24]; randomSeed(analogRead(A7));
  for(byte level=1;level<=24;level++){
    seq[level-1]=random(4);
    for(byte i=0;i<level;i++){flash(seq[i]);delay(150);}
    for(byte i=0;i<level;i++) if(waitButton()!=seq[i]) return;
    delay(400);
  }
}
void reflexGame(){
  randomSeed(analogRead(A7));
  for(byte round=0;round<10;round++){
    delay(random(700,2200)); byte target=random(4);
    digitalWrite(LED[target],HIGH); int hit=waitButton(2500); digitalWrite(LED[target],LOW);
    if(hit!=target) return;
  }
}
void rhythmGame(){
  const byte pattern[]={0,1,2,3,0,2,1,3};
  for(byte i=0;i<8;i++){flash(pattern[i],180); if(waitButton(900)!=pattern[i]) return;}
}
void setup(){
  for(byte i=0;i<4;i++){pinMode(BTN[i],INPUT_PULLUP);pinMode(LED[i],OUTPUT);}
  for(byte i=0;i<3;i++) pinMode(MODE_PINS[i],INPUT_PULLUP);
  pinMode(START_PIN,INPUT_PULLUP);
}
void loop(){
  if(digitalRead(START_PIN)==LOW){
    while(digitalRead(START_PIN)==LOW) delay(5);
    byte mode=readMode();
    if(mode==1) memoryGame();
    if(mode==2) reflexGame();
    if(mode==3) rhythmGame();
  }
}`;

const steps = [
  {
    title:"Coneix el repte", short:"Projecte i components", time:"35 min", area:"Sistemes", accent:"#4977d8",
    intro:"Identifica el sistema, comprova el material i entén el recorregut que seguirem fins a obtindre un prototip segur.",
    build:`<p>Construirem un joc accessible amb quatre botons grans il·luminats. El mateix maquinari executarà <b>memòria, reflexos i ritme</b>.</p><div class="game-cards"><div class="game-card" style="--accent:#ff5f52"><h4>Memòria</h4><p>Repetir una seqüència cada vegada més llarga.</p></div><div class="game-card" style="--accent:#51b879"><h4>Reflexos</h4><p>Prémer el botó encés abans que s'acabe el temps.</p></div><div class="game-card" style="--accent:#f6c94b"><h4>Ritme</h4><p>Imitar patrons lluminosos i sonors.</p></div></div>`,
    theory:`<div class="learn-box"><b>Un sistema de control</b><p>Els botons i el selector són <b>entrades</b>. Arduino llig eixes dades, executa el programa i ordena les <b>eixides</b>: LEDs i so. La powerbank aporta energia; no decideix què passa.</p></div>`,
    work:`<p>Marca únicament allò que tingues físicament i revisa etiquetes i estat.</p><div class="inventory">${["Arduino Nano clàssic","4 botons EG STARTS 60 mm","4 LEDs blancs indicats per a 5 V","4 transistors 2N2222","Resistències (valors encara per calcular)","DFPlayer Mini","Altaveu 3 W · 8 Ω · JST PH2.0","microSD 8 GB","Selector giratori 4 posicions","Polsador d'inici","Powerbank EVARY 5000 mAh · 5 V · 2 A","Protoboard, cables i Faston"].map((x,i)=>`<label><input type="checkbox" data-check="inv-${i}"><span>${x}</span></label>`).join("")}</div><div class="safety"><b>Seguretat del taller</b><p>Desconnecta sempre USB i bateria abans de modificar cables. No alimentes el circuit des de dues fonts alhora.</p></div>`,
    test:`<div class="checklist"><label><input type="checkbox" data-check="s0-a"><span>Puc assenyalar quins components són entrades, control, eixides i alimentació.</span></label><label><input type="checkbox" data-check="s0-b"><span>He separat les peces dubtoses o danyades.</span></label></div>`,
    quiz:{q:"Quin element pren les decisions del joc?",options:["La powerbank","L'Arduino Nano","L'altaveu"],answer:1,ok:"Correcte: Arduino llig entrades i controla les eixides."}
  },
  {
    title:"Quatre verificacions clau", short:"Mesura abans de connectar", time:"45–60 min", area:"Seguretat", accent:"#f0a629",
    intro:"Mesura les dades que depenen de les peces reals. Estes comprovacions bloquegen el cablejat definitiu de potència.",
    build:`<p>Prepararem una fitxa de dades reals del nostre exemplar, no d'un dibuix genèric.</p>`,
    theory:`<div class="learn-box"><b>Per què no podem copiar qualsevol esquema?</b><p>Dos components amb el mateix nom poden tindre terminals diferents. A més, una etiqueta “5 V” indica tensió nominal, però no ens diu automàticament el corrent ni la resistència necessària.</p></div>`,
    work:`<div class="pending-grid"><div class="pending-card"><b>1 · CONSUM REAL DEL LED</b><small>Mesura corrent continu amb el multímetre en sèrie, començant per l'escala alta i amb font protegida. No poses el multímetre en mode A directament entre +5 V i GND.</small><input data-note="led-current" placeholder="Resultat: ____ mA a ____ V"></div><div class="pending-card"><b>2 · MAPA DEL SELECTOR</b><small>Sense alimentació, usa continuïtat. Anota quins terminals queden units en cadascuna de les 4 posicions.</small><input data-note="selector-map" placeholder="P0: __ · P1: __ · P2: __ · P3: __"></div><div class="pending-card"><b>3 · PINOUT DEL 2N2222 REAL</b><small>Identifica fabricant i encapsulat. Verifica en la seua fitxa tècnica quina pota és E, B i C; no assumes l'ordre.</small><input data-note="transistor-pinout" placeholder="Cara plana / potes: ____"></div><div class="pending-card"><b>4 · RESISTÈNCIES</b><small>Confirma tensió, corrent del LED i guany/saturació del transistor abans de calcular la resistència de base. Després decideix si cal pull-down.</small><input data-note="resistors" placeholder="Rb: pendent · Rpd: pendent"></div></div>`,
    test:`<div class="complete-box"><b>Porta de seguretat</b><p>No avances al cablejat dels LEDs fins que el professorat valide les quatre dades. Sí que pots continuar amb els polsadors i la prova del DFPlayer.</p></div>`,
    quiz:{q:"Com es connecta un multímetre per mesurar el corrent d'un únic LED?",options:["En sèrie amb el LED","En paral·lel entre +5 V i GND","Sobre un pin digital"],answer:0,ok:"Exacte. En mode corrent, el multímetre forma part del camí del corrent."}
  },
  {
    title:"Descobreix els botons", short:"COM, NO i porta-LED", time:"30 min", area:"Electricitat", accent:"#ff5f52",
    intro:"Diferencia el microinterruptor del porta-LED i identifica els contactes sense alimentar el component.",
    build:`<p>Cada botó gran conté dos circuits independents: el <b>microinterruptor</b>, que informa Arduino, i el <b>porta-LED</b>, que il·lumina la cúpula.</p>`,
    theory:`<div class="learn-box"><b>Circuit obert i circuit tancat</b><p>El contacte <b>NO</b> està normalment obert. En prémer el botó, COM i NO es connecten i tanquen un camí conductor. El contacte NC funciona a l'inrevés.</p></div>`,
    work:`<ol><li>Trau el microinterruptor del botó si cal, sense forçar les pestanyes.</li><li>Posa el multímetre en continuïtat, amb el circuit sense alimentació.</li><li>Toca COM i NO: sense prémer no ha de sonar; en prémer, sí.</li><li>Identifica a banda els dos terminals del porta-LED. No els confongues amb COM/NO/NC.</li></ol><div class="diagram"><div class="flow"><div class="node control"><b>COM</b><small>comú del polsador</small></div><span>⇄</span><div class="node control"><b>NO</b><small>es tanca en prémer</small></div><span>│ separat de │</span><div class="node output"><b>+ LED −</b><small>circuit de llum</small></div></div></div>`,
    test:`<div class="checklist"><label><input type="checkbox" data-check="s2-a"><span>Els quatre COM–NO només donen continuïtat quan premem.</span></label><label><input type="checkbox" data-check="s2-b"><span>Els porta-LED estan clarament etiquetats i separats.</span></label></div>`,
    quiz:{q:"Què significa NO en un microinterruptor?",options:["No operatiu","Normalment obert","Negatiu obligatori"],answer:1,ok:"Correcte: el contacte es tanca quan prems el botó."}
  },
  {
    title:"Arduino escolta", short:"Entrades digitals", time:"40 min", area:"Electrònica + codi", accent:"#51c6d9",
    intro:"Connecta els quatre microinterruptors i comprova el seu color al monitor sèrie, encara sense LEDs.",
    build:`<p>Farem que Arduino detecte cada pulsació. Connexions proposades, coherents amb el programa de prova:</p><table class="wiring"><thead><tr><th>Botó</th><th>COM</th><th>NO</th></tr></thead><tbody><tr><td>Roig</td><td>GND comú</td><td>D2</td></tr><tr><td>Verd</td><td>GND comú</td><td>D3</td></tr><tr><td>Groc</td><td>GND comú</td><td>D4</td></tr><tr><td>Blau</td><td>GND comú</td><td>D5</td></tr></tbody></table>`,
    theory:`<div class="learn-box"><b>INPUT_PULLUP: la lògica queda invertida</b><p>La resistència interna manté el pin en HIGH quan el botó està obert. En prémer, el pin es connecta a GND i passa a LOW. Això evita una entrada “flotant”.</p></div>`,
    work:`<ol><li>Desconnecta l'USB.</li><li>Uneix els quatre COM a un carril GND.</li><li>Connecta cada NO al seu pin D2–D5.</li><li>Revisa que cap fil toque 5 V i carrega el codi.</li></ol>${codeBlock("Prova de botons · Arduino",buttonTestCode)}`,
    test:`<p>Obri el monitor sèrie a 9600 bauds. Cada pulsació ha de mostrar un sol color correcte. Si apareixen colors sense tocar res, revisa GND, COM/NO i el pin.</p>`,
    quiz:{q:"Amb INPUT_PULLUP, què llig Arduino quan el botó està premut?",options:["HIGH","LOW","Un valor analògic"],answer:1,ok:"Molt bé: prémer connecta l'entrada a GND, per això llig LOW."}
  },
  {
    title:"Il·lumina amb control", short:"LEDs i 2N2222", time:"60 min", area:"Electrònica", accent:"#f6c94b",
    intro:"Construeix un canal de llum amb un transistor com a interruptor, només després de validar les dades pendents.",
    build:`<p>Arduino donarà una ordre de baixa potència. El 2N2222 commutarà el camí del corrent del LED. Repetirem el mateix canal quatre vegades.</p>`,
    theory:`<div class="learn-box"><b>Un transistor no és una simple peça de tres potes</b><p>En commutació, una xicoteta acció a la base permet controlar el corrent entre col·lector i emissor. La resistència de base limita el corrent de control. El seu valor es calcula: no s'endevina.</p></div>`,
    work:`<div class="safety"><b>ATURA'T si falta alguna dada</b><p>Consum del LED, tensió real, pinout E/B/C i resistència de base han d'estar validats. El dibuix és funcional, no representa l'ordre físic de les potes.</p></div><div class="diagram"><div class="flow"><div class="node power"><b>+5 V distribuït</b><small>font comuna</small></div><span>→</span><div class="node output"><b>LED 5 V</b><small>polaritat verificada</small></div><span>→</span><div class="node control"><b>C · 2N2222 · E</b><small>E acaba en GND</small></div><span>←</span><div class="node control"><b>D6 → Rb → B</b><small>Rb calculada</small></div></div></div><table class="wiring"><thead><tr><th>Funció</th><th>Connexió conceptual</th></tr></thead><tbody><tr><td>Potència</td><td>+5 V → LED → C; E → GND</td></tr><tr><td>Control</td><td>D6 → Rb calculada → B</td></tr><tr><td>Referència</td><td>GND d'Arduino i GND dels LEDs en comú</td></tr></tbody></table>${codeBlock("Seqüència de llums · després de validar",ledTestCode)}`,
    test:`<p>Prova primer un canal. Mesura que el LED rep la tensió prevista i que el transistor no s'escalfa. Després replica als pins D7, D8 i D9. Si alguna cosa s'escalfa o parpelleja, talla l'alimentació.</p>`,
    quiz:{q:"Per què usem el 2N2222?",options:["Per reproduir MP3","Per fer d'interruptor electrònic del LED","Per augmentar la tensió a 12 V"],answer:1,ok:"Correcte: separa l'ordre del pin del camí de corrent del LED."}
  },
  {
    title:"Dona-li veu", short:"DFPlayer i altaveu", time:"50 min", area:"So digital", accent:"#9b69db",
    intro:"Prepara la microSD, connecta el DFPlayer Mini i reprodueix el primer efecte de so.",
    build:`<p>El DFPlayer llegirà arxius de la microSD i excitarà directament l'altaveu passiu de 8 Ω entre SPK1 i SPK2.</p>`,
    theory:`<div class="learn-box"><b>De dades a vibracions</b><p>Un MP3 conté dades digitals comprimides. El DFPlayer les descodifica i crea un senyal elèctric variable. L'altaveu transforma eixe senyal en moviment de la membrana i, finalment, en so.</p></div>`,
    work:`<ol><li>Formata la microSD en FAT32 i crea la carpeta <code>mp3</code>.</li><li>Anomena el primer arxiu <code>0001.mp3</code>.</li><li>Amb tot desconnectat: VCC → 5 V; GND → GND; SPK1 i SPK2 → els dos fils de l'altaveu.</li><li>Arduino D11 (TX) → resistència sèrie d'1 kΩ → RX del DFPlayer. Arduino D10 (RX) ← TX del DFPlayer.</li><li>Insereix la microSD abans d'alimentar.</li></ol><p class="callout">El connector JST PH2.0 de l'altaveu no encaixa directament al DFPlayer. Usa un adaptador o una unió segura als fils; no deixes coure descobert.</p>${codeBlock("Prova de so · DFPlayer",soundCode)}`,
    test:`<p>Alimentació única de 5 V i GND comú. En arrancar, ha de sonar <code>0001.mp3</code> a volum moderat. Si no sona: comprova FAT32, nom, inserció de la targeta, RX/TX creuats i alimentació.</p>`,
    quiz:{q:"On connectem l'altaveu passiu?",options:["Entre SPK1 i SPK2","Entre 5 V i GND","Al pin D2"],answer:0,ok:"Exacte: SPK1 i SPK2 són l'eixida amplificada del DFPlayer."}
  },
  {
    title:"Tria el mode", short:"Selector de 4 posicions", time:"45 min", area:"Entrades", accent:"#50a4a0",
    intro:"Converteix el mapa de continuïtat mesurat en una lectura segura dels tres modes i una posició de repòs.",
    build:`<p>Assignarem tres posicions als jocs i una a repòs. <b>Repòs no implica necessàriament apagat físic.</b></p>`,
    theory:`<div class="learn-box"><b>Selector lògic o interruptor d'alimentació?</b><p>Un selector d'un circuit pot indicar el mode a Arduino, però normalment no talla tota l'energia. Només podem dir que la posició 0 apaga el sistema si els contactes i la seua intensitat admissible ho permeten i s'ha cablejat expressament per a això.</p></div>`,
    work:`<ol><li>Recupera el mapa del pas 2.</li><li>Identifica el terminal comú real, si n'hi ha.</li><li>Proposta només després de verificar: COM → GND; tres contactes independents → A0, A1 i A2 configurats com INPUT_PULLUP.</li><li>Deixa la quarta posició com a repòs lògic si no activa cap dels tres pins.</li><li>Connecta el botó d'inici entre D12 i GND.</li></ol><div class="safety"><b>No uses els noms A0/A1/A2 com si foren terminals físics del selector.</b><p>Són pins de l'Arduino. El selector ha de mapar-se amb les mesures del teu exemplar.</p></div>`,
    test:`<p>Un programa de diagnosi ha de mostrar exactament un mode en cada posició. Si dues entrades canvien alhora, documenta-ho: el selector pot tindre una arquitectura diferent i cal adaptar el codi.</p>`,
    quiz:{q:"La posició de repòs del selector apaga sempre la bateria?",options:["Sí, per definició","No; només si el cablejat i els contactes tallen l'alimentació","Sí, si Arduino usa INPUT_PULLUP"],answer:1,ok:"Correcte. Repòs lògic i apagada elèctrica són funcions diferents."}
  },
  {
    title:"Alimenta sense sorpreses", short:"Powerbank i distribució", time:"40 min", area:"Energia", accent:"#51b879",
    intro:"Distribueix 5 V en paral·lel i comprova tensió, consum total i comportament de la powerbank.",
    build:`<p>Crearem dos rails robustos: <b>+5 V</b> i <b>GND</b>. Arduino, DFPlayer i els quatre canals de LED compartiran la mateixa referència.</p>`,
    theory:`<div class="learn-box"><b>Paral·lel i autonomia</b><p>En paral·lel, tots els blocs reben la mateixa tensió. Els corrents se sumen. La indicació 5 V · 2 A és un màxim de la font, no el corrent que obliga a circular. L'autonomia real només es pot estimar després de mesurar el consum del prototip.</p></div>`,
    work:`<div class="diagram"><div class="flow"><div class="node power"><b>EVARY</b><small>5 V · màx. indicat 2 A</small></div><span>→</span><div class="node"><b>Distribució</b><small>rail +5 V / rail GND</small></div><span>↗</span><div class="node control"><b>Nano</b><small>control</small></div><span>·</span><div class="node output"><b>DFPlayer + LEDs</b><small>càrregues</small></div></div></div><ol><li>Mesura 5 V a l'eixida abans de connectar el circuit.</li><li>Alimenta tots els blocs des d'una única font i uneix totes les masses.</li><li>Mesura el consum total amb els quatre LEDs actius i so moderat.</li><li>Deixa el joc 20 minuts en repòs i comprova si la powerbank s'apaga automàticament.</li></ol><div class="pending-card"><b>REGISTRE REAL D'ALIMENTACIÓ</b><input data-note="power-result" placeholder="Repòs: __ mA · màxim: __ mA · autoapagada: sí/no"></div>`,
    test:`<div class="checklist"><label><input type="checkbox" data-check="s7-a"><span>Cap bloc rep alimentació des de dues fonts.</span></label><label><input type="checkbox" data-check="s7-b"><span>El consum màxim mesurat queda per davall del límit verificat de la font i del cablejat.</span></label></div>`,
    quiz:{q:"En una distribució en paral·lel, què comparteixen els blocs?",options:["La mateixa tensió","El mateix programa","Un corrent fix de 2 A"],answer:0,ok:"Correcte: tots reben 5 V; el corrent total és la suma del que demana cada branca."}
  },
  {
    title:"Programa els tres jocs", short:"Memòria, reflexos i ritme", time:"2–3 sessions", area:"Programació", accent:"#4977d8",
    intro:"Integra entrades i eixides en una base funcional. Després afegirem sons, nivells i adaptacions UECO.",
    build:`<div class="game-cards"><div class="game-card" style="--accent:#ff5f52"><h4>Memòria</h4><p>Vector, nivell i comparació.</p></div><div class="game-card" style="--accent:#51b879"><h4>Reflexos</h4><p>Temps aleatori i resposta límit.</p></div><div class="game-card" style="--accent:#f6c94b"><h4>Ritme</h4><p>Patró fix i finestra temporal.</p></div></div>`,
    theory:`<div class="learn-box"><b>Un programa és una màquina d'estats</b><p>El joc espera, llig el selector, inicia un mode, presenta estímuls, compara respostes i torna a esperar. Les funcions separen problemes grans en parts comprovables.</p></div>`,
    work:`<div class="safety"><b>Abans de carregar</b><p>Adapta <code>MODE_PINS</code> al mapa real. El programa activa D6–D9: no connectes els LEDs si la fase de transistors no està validada.</p></div>${codeBlock("Base integrada · tres jocs",gameCode)}`,
    test:`<p>Prova cada mode per separat. Registra: encert, error, temps d'espera, canvi de mode i reinici. El codi és una base funcional; l'àudio es pot afegir cridant el DFPlayer en <code>flash()</code> i en els resultats.</p>`,
    quiz:{q:"Per què dividim cada joc en una funció?",options:["Per reduir la tensió","Per organitzar, provar i reutilitzar el codi","Perquè la microSD ho exigeix"],answer:1,ok:"Exacte. Les funcions fan el programa més llegible i fàcil de depurar."}
  },
  {
    title:"Integra el prototip", short:"Tot junt a protoboard", time:"60–90 min", area:"Integració", accent:"#e66c88",
    intro:"Uneix els subsistemes ja provats, un cada vegada, i mantín un registre de diagnosi.",
    build:`<p>Passarem de quatre proves separades a un únic sistema: botons, llums, selector, inici i so.</p>`,
    theory:`<div class="learn-box"><b>Integrar no és connectar-ho tot de colp</b><p>Quan afegim un bloc cada vegada, si apareix un error sabem quin canvi l'ha provocat. Esta és una estratègia de depuració i també una manera de reduir riscos.</p></div>`,
    work:`<ol><li>Comença amb Arduino + botons.</li><li>Afig un únic canal LED validat; després els altres tres.</li><li>Afig selector i botó d'inici.</li><li>Afig DFPlayer amb volum moderat.</li><li>Finalment, canvia de l'USB de programació a la powerbank; mai mantingues les dues alimentacions alhora si el teu muntatge no ho contempla expressament.</li></ol>`,
    test:`<table class="wiring"><thead><tr><th>Prova</th><th>Resultat esperat</th><th>Si falla</th></tr></thead><tbody><tr><td>4 botons</td><td>Color correcte</td><td>COM/NO, GND, D2–D5</td></tr><tr><td>4 llums</td><td>Una a una</td><td>Pinout, Rb, polaritat</td></tr><tr><td>Selector</td><td>Un mode</td><td>Mapa de continuïtat</td></tr><tr><td>So</td><td>MP3 net</td><td>FAT32, RX/TX, GND</td></tr></tbody></table>`,
    quiz:{q:"Quina és la millor seqüència d'integració?",options:["Tot alhora","Un subsistema provat cada vegada","Primer la caixa definitiva"],answer:1,ok:"Correcte. Així podem localitzar l'origen d'un error."}
  },
  {
    title:"Construeix la caixa", short:"Disseny i accessibilitat", time:"2 sessions", area:"Fabricació", accent:"#9a7354",
    intro:"Dissenya una caixa reparable, estable i còmoda per a l'alumnat de la UECO.",
    build:`<p>Un panell superior amb quatre botons separats, control d'inici i selector; interior accessible i altaveu protegit.</p>`,
    theory:`<div class="learn-box"><b>Ergonomia i manteniment</b><p>Un bon producte no sols funciona: comunica què cal fer, resisteix l'ús i permet reparar-se. El contrast, l'espai entre botons i les etiquetes amb pictogrames poden ser tan importants com l'electrònica.</p></div>`,
    work:`<ol><li>Fes una plantilla de cartó a escala real abans de tallar.</li><li>Comprova que els quatre forats admeten els botons de 60 mm sense col·lidir per davall.</li><li>Situa selector i inici fora de la zona de joc.</li><li>Preveu reixeta per a l'altaveu, accés a USB/microSD i tapa inferior desmuntable.</li><li>Fixa plaques amb separadors, no amb cola sobre soldadures.</li><li>Organitza i etiqueta els cables; afegeix alleujament de tracció.</li></ol><div class="safety"><b>Mesura la peça real abans de perforar.</b><p>“60 mm” descriu el botó, però el diàmetre del forat i la profunditat útil depenen del model.</p></div>`,
    test:`<div class="checklist"><label><input type="checkbox" data-check="s10-a"><span>La caixa no es mou en prémer fort.</span></label><label><input type="checkbox" data-check="s10-b"><span>Cap cable queda pinçat i la tapa es pot obrir.</span></label><label><input type="checkbox" data-check="s10-c"><span>Colors, pictogrames i posicions són fàcils d'entendre.</span></label></div>`,
    quiz:{q:"Per què fem primer una plantilla de cartó?",options:["Per augmentar el volum","Per validar mesures i ergonomia abans de tallar","Per substituir la caixa definitiva"],answer:1,ok:"Exacte. Una prova barata evita errors difícils de corregir."}
  },
  {
    title:"Valida i documenta", short:"Prova final UECO", time:"60 min + ús real", area:"Avaluació", accent:"#51b879",
    intro:"Comprova seguretat, funcionament i accessibilitat amb una validació repetible i registra millores per a la versió 2.",
    build:`<p>Obtindrem una versió candidata que una altra persona puga encendre, entendre, jugar i apagar amb ajuda mínima.</p>`,
    theory:`<div class="learn-box"><b>Validar és provar amb criteris</b><p>“Funciona” no és prou precís. Definim resultats observables: no s'escalfa, cada botó respon, el mode correspon al selector, el volum és còmode i el cablejat resisteix l'ús.</p></div>`,
    work:`<div class="checklist">${["Inspecció visual sense fils solts ni coure descobert","Tensió de 5 V confirmada abans de connectar mòduls","30 minuts de joc sense escalfament anòmal","10 pulsacions correctes per cada botó","Tres modes seleccionats correctament","Inici i reinici previsibles","Volum adequat i so sense distorsió","Prova de powerbank en repòs superada","Tapa, peus i cables resisteixen l'ús","Prova amb usuari UECO i observacions anotades"].map((x,i)=>`<label><input type="checkbox" data-check="final-${i}"><span>${x}</span></label>`).join("")}</div><div class="pending-card"><b>OBSERVACIONS PER A LA SEGÜENT VERSIÓ</b><input data-note="final-notes" placeholder="Què canviaria l'alumnat o el professorat?"></div>`,
    test:`<div class="complete-box"><b>Defensa tècnica de 60 segons</b><p>L'equip ha de poder explicar: entrades → Arduino → eixides; per què hi ha transistors; com es tria el mode; i quines mesures reals van determinar el cablejat.</p><button id="finishProject">Marca el projecte com a validat</button></div>`,
    quiz:{q:"Quina evidència és millor per dir que el prototip està validat?",options:["Que sembla bonic","Una llista de proves amb resultats observables","Que el codi compila una vegada"],answer:1,ok:"Correcte. La validació necessita criteris, mesures i ús real."}
  }
];

const deepTheory = [
  {title:"Sistemes de control: entrada, procés i eixida",html:`<h3>Un objecte que rep informació i actua</h3><p>Un sistema de control observa què passa al seu voltant mitjançant les entrades, transforma eixa informació seguint unes regles i produeix una resposta. En el nostre joc, prémer un botó no encén directament una llum: primer Arduino detecta la pulsació, el programa decideix si és correcta i després activa llum o so.</p><div class="analogy"><span>🚦</span><p><b>Pensa en un semàfor.</b> Els sensors o polsadors són entrades; el controlador aplica una seqüència; els llums són eixides. El Simon utilitza la mateixa arquitectura, encara que amb una finalitat lúdica.</p></div><div class="vocab-grid"><div class="vocab-card"><b>Entrada</b>Informació que arriba al sistema.</div><div class="vocab-card"><b>Processament</b>Decisions que executa el programa.</div><div class="vocab-card"><b>Eixida</b>Acció observable: llum o so.</div><div class="vocab-card"><b>Alimentació</b>Energia que fa possible el funcionament.</div></div><div class="think-card"><b>Pregunta-guia</b>Si canviem el programa però no el cablejat, podem obtindre un joc diferent? Explica per què.</div>`},
  {title:"Tensió, intensitat i mesura segura",html:`<h3>Tres magnituds que no són el mateix</h3><p>La <b>tensió</b> descriu la diferència d'energia elèctrica entre dos punts i es mesura en volts. La <b>intensitat</b> indica la quantitat de càrrega que travessa un punt cada segon i es mesura en amperes. La <b>resistència</b> s'oposa al pas del corrent i es mesura en ohms.</p><p>Per mesurar tensió, el multímetre observa dos punts i es connecta en paral·lel. Per mesurar intensitat, tot el corrent ha de travessar-lo i es connecta en sèrie. Confondre estes dues connexions pot provocar un curtcircuit.</p><div class="analogy"><span>🚰</span><p>La tensió s'assembla a la pressió de l'aigua; la intensitat, al cabal que passa per la canonada; i la resistència, a l'estretor del tub. És una analogia útil, però els electrons no són literalment aigua.</p></div><div class="vocab-grid"><div class="vocab-card"><b>V</b>Volt: unitat de tensió.</div><div class="vocab-card"><b>A / mA</b>Ampere i mil·liampere: intensitat.</div><div class="vocab-card"><b>Ω</b>Ohm: unitat de resistència.</div><div class="vocab-card"><b>Continuïtat</b>Existència d'un camí conductor.</div></div><div class="think-card"><b>Error freqüent</b>En mode corrent, no poses mai les puntes directament entre +5 V i GND: el multímetre oferiria un camí de resistència molt baixa.</div>`},
  {title:"Interruptors, contactes i continuïtat",html:`<h3>Un polsador crea o interromp un camí</h3><p>Un microinterruptor té un contacte comú, COM, i pot oferir un camí normalment obert, NO, i un altre normalment tancat, NC. “Normalment” descriu l'estat quan ningú el prem. En el nostre joc usem COM i NO perquè la pulsació tanque el circuit només durant un instant.</p><p>La prova de continuïtat injecta un senyal de prova molt xicotet i indica si hi ha un camí conductor. S'ha de fer sense alimentar el component des d'una altra font.</p><div class="analogy"><span>🚪</span><p>Un contacte NO és com una porta que normalment està oberta al pas de persones però, en electricitat, “obert” significa que el camí està interromput. És una diferència de llenguatge important.</p></div><div class="vocab-grid"><div class="vocab-card"><b>COM</b>Terminal comú.</div><div class="vocab-card"><b>NO</b>Obert en repòs; tancat en prémer.</div><div class="vocab-card"><b>NC</b>Tancat en repòs; obert en prémer.</div><div class="vocab-card"><b>Rebot</b>Canvis ràpids del contacte en prémer.</div></div><div class="think-card"><b>Pregunta-guia</b>Per què el porta-LED i el microinterruptor poden provar-se de manera independent encara que estiguen dins del mateix botó?</div>`},
  {title:"Senyals digitals, HIGH, LOW i pull-up",html:`<h3>Arduino només necessita distingir dos estats</h3><p>Una entrada digital classifica la tensió que rep com a nivell alt o baix. Si el pin queda desconnectat, pot captar soroll elèctric i canviar aparentment sense que ningú prema res; diem que està flotant.</p><p><code>INPUT_PULLUP</code> activa una resistència interna que manté el pin en HIGH. El polsador el connecta a GND quan es prem, de manera que la lectura passa a LOW. La lògica sembla invertida, però és estable i estalvia una resistència externa per entrada.</p><div class="analogy"><span>🧲</span><p>La pull-up és com una goma suau que manté una palanca en una posició coneguda. El botó la força a l'altra posició i, en soltar, torna al seu estat estable.</p></div><div class="vocab-grid"><div class="vocab-card"><b>HIGH</b>Nivell lògic alt.</div><div class="vocab-card"><b>LOW</b>Nivell lògic baix.</div><div class="vocab-card"><b>GND</b>Referència comuna del circuit.</div><div class="vocab-card"><b>Antirebot</b>Filtre temporal de pulsacions falses.</div></div><div class="think-card"><b>Comprova-ho al codi</b>Busca la condició <code>digitalRead(...) == LOW</code>. Ara pots explicar per què LOW significa “premut”.</div>`},
  {title:"El transistor com a interruptor electrònic",html:`<h3>Controlar una càrrega sense fer-la passar pel pin</h3><p>El 2N2222 és un transistor NPN. En este projecte treballa com un interruptor de costat baix: el LED rep alimentació des del rail de +5 V i el transistor connecta o interromp el seu retorn cap a GND.</p><p>La base rep l'ordre d'Arduino a través d'una resistència. Eixa resistència es calcula a partir de les dades reals del LED, el punt de treball desitjat i les especificacions del transistor. El nom 2N2222 no garanteix l'ordre físic de les potes: encapsulat i fabricant importen.</p><div class="analogy"><span>🚪</span><p>Arduino no “alimenta” el LED; envia una ordre a una porta electrònica. El corrent de la càrrega circula per un camí preparat per a ella.</p></div><div class="vocab-grid"><div class="vocab-card"><b>Base (B)</b>Terminal de control.</div><div class="vocab-card"><b>Col·lector (C)</b>Rep el corrent de la càrrega.</div><div class="vocab-card"><b>Emissor (E)</b>Retorn cap a GND en este muntatge.</div><div class="vocab-card"><b>Saturació</b>Estat de conducció forta en commutació.</div></div><div class="think-card"><b>Pendent real</b>Sense consum mesurat, pinout verificat i dades de transistor no definim Rb ni dibuixem l'ordre físic de les potes.</div>`},
  {title:"Com viatja un so digital fins a l'altaveu",html:`<h3>Dades, comunicació i moviment</h3><p>L'arxiu MP3 no és so físic: és una representació digital comprimida. El DFPlayer llig la microSD, descodifica les dades i genera un senyal elèctric d'àudio. La seua etapa d'eixida mou la membrana de l'altaveu entre SPK1 i SPK2.</p><p>Arduino envia ordres al DFPlayer mitjançant comunicació sèrie: els bits viatgen un darrere d'un altre. Per això TX d'un dispositiu es connecta a RX de l'altre. GND comú permet que tots dos interpreten els nivells respecte de la mateixa referència.</p><div class="analogy"><span>🎼</span><p>La microSD és la partitura, el DFPlayer és l'intèrpret i l'altaveu és l'instrument que posa l'aire en moviment.</p></div><div class="vocab-grid"><div class="vocab-card"><b>TX</b>Transmet dades.</div><div class="vocab-card"><b>RX</b>Rep dades.</div><div class="vocab-card"><b>Baud</b>Ritme de símbols de comunicació.</div><div class="vocab-card"><b>Altaveu passiu</b>Converteix senyal elèctric en vibració.</div></div><div class="think-card"><b>Error freqüent</b>Connectar RX amb RX no crea un diàleg: transmissor i receptor han de quedar creuats.</div>`},
  {title:"Selectors: posició mecànica i informació elèctrica",html:`<h3>La roda visible no revela els contactes interns</h3><p>Un selector giratori desplaça contactes interns quan canviem de posició. Pot tindre un comú i diverses eixides, diversos pols independents o contactes que se solapen durant el canvi. Per això cal construir el mapa de continuïtat del nostre exemplar.</p><p>Arduino pot llegir tres contactes com entrades digitals i interpretar l'absència d'eixos contactes com a repòs. Açò és selecció lògica. Tallar l'alimentació és una funció diferent i només és segura si el selector i el cablejat estan dissenyats per a la intensitat del conjunt.</p><div class="vocab-grid"><div class="vocab-card"><b>Posició estable</b>La roda es queda al lloc seleccionat.</div><div class="vocab-card"><b>Pol</b>Circuit independent dins del selector.</div><div class="vocab-card"><b>Via</b>Contacte que pot seleccionar-se.</div><div class="vocab-card"><b>Mapa</b>Relació mesurada entre posició i terminals.</div></div><div class="think-card"><b>Pregunta-guia</b>Què mostraria Arduino si dues vies tingueren continuïtat al mateix temps? Com hauria de reaccionar el programa?</div>`},
  {title:"Alimentació en paral·lel, potència i autonomia",html:`<h3>Mateixa tensió, corrents que se sumen</h3><p>Quan Arduino, DFPlayer i LEDs es connecten entre els mateixos rails de +5 V i GND, estan en paral·lel. Cada branca rep la mateixa tensió i pren el corrent que necessita segons el seu funcionament. La font ha de poder aportar la suma sense superar els seus límits ni els del cablejat.</p><p>La potència instantània relaciona tensió i corrent. L'autonomia, en canvi, depén del consum al llarg del temps, de les pèrdues de conversió i del comportament de la powerbank. Per això la mesurem en el prototip en lloc d'afirmar un nombre teòric.</p><div class="analogy"><span>🛣️</span><p>El rail de 5 V és una via principal amb diverses eixides. Cada branca porta trànsit diferent, però totes parteixen del mateix nivell d'alimentació.</p></div><div class="vocab-grid"><div class="vocab-card"><b>Paral·lel</b>Branques entre els mateixos dos nodes.</div><div class="vocab-card"><b>Potència</b>Ritme de transferència d'energia.</div><div class="vocab-card"><b>Càrrega</b>Element que consumeix energia.</div><div class="vocab-card"><b>Autoapagada</b>Protecció possible de la powerbank a baix consum.</div></div><div class="think-card"><b>Regla del taller</b>Una única font activa. Unir dues eixides de 5 V sense un disseny específic pot fer que una alimente l'altra.</div>`},
  {title:"Algoritmes, funcions i màquines d'estats",html:`<h3>El joc avança entre situacions ben definides</h3><p>Un algoritme és una seqüència finita d'instruccions. En el Simon, no totes les instruccions s'executen sempre: el programa canvia d'estat entre espera, presentació del patró, lectura de resposta, encert i error.</p><p>Les funcions agrupen comportaments amb un nom. Els vectors guarden seqüències; els bucles repeteixen accions; les condicions decideixen; i els temporitzadors controlen quan ha de passar alguna cosa. Separar estes idees facilita provar-les.</p><div class="analogy"><span>🍳</span><p>Una recepta té passos, decisions i repeticions. Però un programa és més estricte: no interpreta intencions; executa exactament les instruccions escrites.</p></div><div class="vocab-grid"><div class="vocab-card"><b>Variable</b>Dada que pot canviar.</div><div class="vocab-card"><b>Vector</b>Col·lecció ordenada de dades.</div><div class="vocab-card"><b>Condició</b>Pregunta lògica que guia una decisió.</div><div class="vocab-card"><b>Funció</b>Bloc reutilitzable d'instruccions.</div></div><div class="think-card"><b>Repte</b>Dibuixa els estats del joc de memòria i les transicions que provoca l'alumnat.</div>`},
  {title:"Integració i diagnosi per blocs",html:`<h3>Un sistema complex es construeix amb subsistemes provats</h3><p>Una fallada global pot tindre moltes causes: alimentació, connexió, pin incorrecte, programa o component. Si cada bloc funciona abans d'integrar-lo, reduïm les possibilitats i podem comparar l'estat anterior amb el nou.</p><p>La diagnosi segueix evidències: primer inspecció visual, després alimentació, després senyals d'entrada i finalment eixides. Canviar moltes coses alhora impedeix saber quina modificació ha resolt o creat l'error.</p><div class="vocab-grid"><div class="vocab-card"><b>Subsistema</b>Part amb una funció pròpia.</div><div class="vocab-card"><b>Integració</b>Unió coordinada dels blocs.</div><div class="vocab-card"><b>Hipòtesi</b>Explicació provisional d'una fallada.</div><div class="vocab-card"><b>Evidència</b>Mesura o observació que permet decidir.</div></div><div class="think-card"><b>Mètode</b>Canvia una sola variable, repeteix la prova i registra el resultat.</div>`},
  {title:"Ergonomia, accessibilitat i disseny per al manteniment",html:`<h3>Dissenyar per a persones reals</h3><p>L'ergonomia adapta l'objecte a les capacitats i necessitats de qui l'utilitza. Botons grans i separats redueixen pulsacions accidentals; el contrast facilita identificar-los; pictogrames i sons poden reforçar la instrucció.</p><p>L'accessibilitat no és un afegit decoratiu. Cal observar l'ús real: força necessària, abast dels braços, sensibilitat al volum, comprensió de les regles i temps de resposta. La caixa també ha de permetre reparar: tapa desmuntable, cables etiquetats i connectors accessibles.</p><div class="vocab-grid"><div class="vocab-card"><b>Ergonomia</b>Adaptació entre persona, tasca i objecte.</div><div class="vocab-card"><b>Contrast</b>Diferència visual que facilita distingir.</div><div class="vocab-card"><b>Feedback</b>Resposta que confirma una acció.</div><div class="vocab-card"><b>Mantenibilitat</b>Facilitat per revisar i reparar.</div></div><div class="think-card"><b>Observa, no supongues</b>Una solució accessible per a una persona pot no ser-ho per a una altra. La prova amb usuaris forma part del disseny.</div>`},
  {title:"Validació, criteris i millora iterativa",html:`<h3>De “sembla funcionar” a una prova repetible</h3><p>Validar significa comparar el prototip amb criteris definits. Una prova útil indica condicions, acció i resultat esperat: per exemple, “després de deu pulsacions per botó, el monitor identifica sempre el color correcte”.</p><p>Les fallades trobades no invaliden el projecte; aporten informació per a la següent iteració. Documentar mesures, canvis i resultats permet que un altre equip reproduïsca el procés i evita repetir errors.</p><div class="analogy"><span>🔁</span><p>Dissenyar és un cicle: imaginar, construir, provar, aprendre i modificar. La primera versió no és el final; és una eina per descobrir què cal millorar.</p></div><div class="vocab-grid"><div class="vocab-card"><b>Criteri</b>Condició observable d'èxit.</div><div class="vocab-card"><b>Repetibilitat</b>Obtindre resultats coherents en repetir.</div><div class="vocab-card"><b>Iteració</b>Nova versió basada en allò aprés.</div><div class="vocab-card"><b>Traçabilitat</b>Registre de decisions i canvis.</div></div><div class="think-card"><b>Tancament</b>Quina prova demostraria millor que el joc és comprensible i útil per a l'alumnat UECO?</div>`}
];

const diagramData = [
  ["BOTONS + SELECTOR","ARDUINO","LLUM + SO","La informació avança d'entrada a control i d'ací a les eixides."],
  ["FONT 5 V","MULTÍMETRE EN SÈRIE","LED REAL","Per mesurar intensitat, el corrent travessa font, mesurador i càrrega."],
  ["COM","CONTACTE NO","ENTRADA","En prémer, COM i NO tanquen el camí. El porta-LED és un altre circuit."],
  ["PULL-UP → HIGH","BOTÓ","GND → LOW","La resistència interna fixa l'estat; el botó força el pin a GND."],
  ["D6 → Rb → BASE","2N2222 VERIFICAT","LED → GND","El senyal controla el transistor; la càrrega circula per un camí separat."],
  ["MP3 A LA microSD","DFPLAYER","SPK1 ↔ ALTAVEU ↔ SPK2","Les dades es descodifiquen i acaben convertides en vibracions de l'aire."],
  ["POSICIÓ MECÀNICA","CONTACTES DESCONEGUTS","MODE LLEGIT","El mapa de continuïtat tradueix cada posició a una combinació elèctrica."],
  ["POWERBANK 5 V","RAILS +5 V / GND","BRANQUES EN PARAL·LEL","Totes les branques reben 5 V; els seus corrents se sumen a la font."],
  ["ESPERA","JOC ACTIU","RESULTAT","El programa canvia d'estat segons selector, inici, temps i respostes."],
  ["BLOC PROVAT","AFEGEIX UN BLOC","TORNA A PROVAR","Integrar gradualment permet localitzar l'origen d'una fallada."],
  ["PERSONA","INTERFÍCIE","CAIXA REPARABLE","Mesures, contrast, força, espai i manteniment formen part del disseny."],
  ["CRITERI","PROVA + EVIDÈNCIA","NOVA VERSIÓ","Validar produeix informació concreta per a la següent iteració."]
];

function conceptDiagram(i){const d=diagramData[i];return `<figure class="concept-visual" aria-label="Diagrama: ${d[3]}"><svg viewBox="0 0 760 180" role="img"><defs><marker id="arrow${i}" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="#f6c94b"/></marker></defs><rect class="box" x="25" y="45" width="205" height="80" rx="14"/><rect class="box" x="278" y="45" width="205" height="80" rx="14"/><rect class="box" x="530" y="45" width="205" height="80" rx="14"/><path class="wire signal" d="M230 85H268" marker-end="url(#arrow${i})"/><path class="wire safe" d="M483 85H520" marker-end="url(#arrow${i})"/><text x="128" y="80" text-anchor="middle">${d[0]}</text><text x="380" y="80" text-anchor="middle">${d[1]}</text><text x="632" y="80" text-anchor="middle">${d[2]}</text><text class="small" x="128" y="104" text-anchor="middle">PAS ${String(i+1).padStart(2,"0")}</text><text class="small" x="380" y="104" text-anchor="middle">RELACIÓ</text><text class="small" x="632" y="104" text-anchor="middle">RESULTAT</text></svg><figcaption>${d[3]}</figcaption></figure>`}

steps.forEach((s,i)=>{s.theory+=conceptDiagram(i)+`<button class="deep-button" data-deep="${i}"><span>+</span> Vull entendre-ho millor</button>`});

const oldSteps = steps.slice();
function newChallenge(title, short, area, intro, theory, work, test, quiz, deep, diagramIndex) {
  const index = deepTheory.push({title,html:deep})-1;
  return {title,short,area,intro,time:"1 sessió",accent:"#4977d8",build:`<p>${intro}</p>`,
    theory:`<div class="learn-box">${theory}</div>${conceptDiagram(diagramIndex)}<button class="deep-button" data-deep="${index}"><span>+</span> Vull entendre-ho millor</button>`,work,test,quiz};
}
const needs = newChallenge("Escoltem les necessitats de la UECO","Necessitats i inclusió","Aprenentatge servei","Definim amb els destinataris què hauria de fer el dispositiu i com hauria de ser.","<p>La tecnologia dona resposta a necessitats humanes. L'accessibilitat física, cognitiva, sensorial i emocional ens ajuda a convertir una idea de joc en un producte útil per a persones diverses.</p>","<ol><li>Pregunteu al professorat UECO quins estímuls, temps i ajudes són adequats.</li><li>Identifiqueu barreres: força, abast, contrast, comprensió i volum.</li><li>Escriviu tres requisits observables i una prioritat.</li></ol>","<p>Compartiu els requisits amb la persona de referència de la UECO i reviseu-los.</p>",{q:"Què ha de guiar el disseny?",options:["Les necessitats contrastades","Només els colors preferits","El nombre de components"],answer:0,ok:"Correcte: les necessitats orienten les decisions tècniques."},"<h3>Tecnologia inclusiva i ApS</h3><p>Un projecte d'aprenentatge servei combina aprenentatges amb una contribució a la comunitat. Dissenyar amb les persones implica escoltar, observar, formular requisits i validar el resultat. Un mateix estímul pot ajudar una persona i resultar excessiu per a una altra. Oferir opcions de temps, volum o suport visual permet flexibilitzar l'experiència.</p><div class='think-card'><b>Reflexiona</b>Quina barrera podria dificultar l'ús dels quatre botons i com la reduiries?</div>",10);
const design = newChallenge("Dissenyem i planifiquem","Disseny i planificació","Projectes","Preparem un esbós del dispositiu, les dimensions i el pla de treball de l'equip.","<p>Un esbós representa una solució possible. Un plànol acotat afegeix mesures, i el pla de treball ordena tasques, recursos i dependències. Els requisits del projecte guien estes decisions.</p>","<ol><li>Mesura les peces reals i dibuixa una vista superior i lateral.</li><li>Marca controls, obertures i manteniment.</li><li>Distribuïx rols i sessions de 55 minuts.</li><li>Planifica les proves abans de fabricar.</li></ol>","<p>Una altra persona ha de poder entendre les dimensions i l'ordre de construcció a partir del vostre document.</p>",{q:"Per què cal acotar l'esbós?",options:["Per decidir mesures i comprovar que les peces caben","Per substituir les mesures reals","Per evitar planificar"],answer:0,ok:"Exacte: les cotes permeten comprovar la viabilitat."},"<h3>Del requisit al prototip</h3><p>Transforma les necessitats en característiques mesurables. Compara alternatives valorant accessibilitat, cost, seguretat, materials i reparabilitat. Una planificació cooperativa inclou responsabilitats, recursos, ordre de tasques i revisions. La construcció pot començar després de verificar dimensions i connexions.</p>",10);
const docs = newChallenge("Documentem i presentem","Memòria i presentació","Comunicació","Preparem una memòria tècnica i una demostració clara del producte final.","<p>Documentar és deixar constància de com i per què s'ha resolt un problema. La comunicació tècnica combina llenguatge precís, esquemes, plànols, programes, mesures, evidències i conclusions.</p>","<ol><li>Organitza fitxes, mesures, esquemes i versions del codi.</li><li>Registra fonts, autoria i llicències dels recursos utilitzats.</li><li>Descriu incidents, solucions i proves.</li><li>Prepara una demostració accessible per a la UECO.</li></ol>","<p>Presenta els tres modes i justifica una decisió tècnica i una decisió d'accessibilitat amb evidències.</p>",{q:"Què ha d'incloure una memòria tècnica?",options:["Només el resultat final","Decisions, esquemes, proves i millores","Només fotografies"],answer:1,ok:"Correcte: la memòria permet comprendre i reproduir el procés."},"<h3>Comunicació i autoria</h3><p>Un document tècnic permet compartir resultats, mantindre i reparar un producte. Usa vocabulari inclusiu, imatges amb peu explicatiu i unitats correctes. Diferencia les dades mesurades de les estimacions. Mantín còpies de seguretat i registra autoria i llicència dels arxius d'àudio, imatges i biblioteques.</p>",11);
const program = oldSteps[8];
const gameChallenges = [
  ["Programem Simon","Simon · memòria","Variables, vectors, seqüències i bucles","La seqüència es guarda en un vector. Cada nivell afegix una posició i compara les pulsacions amb el patró.","Traça tres rondes a mà, anotant el vector i l'índex de comparació. Prova que un error interromp la ronda.","Un vector manté una seqüència ordenada."],
  ["Programem el ritme","Ritme · coordinació","Patrons i temporització","Una finestra temporal permet comparar una pulsació amb el patró presentat. La duració del senyal i el temps de resposta són variables diferents.","Representa un patró amb quatre colors en una línia temporal i prova dos intervals. Revisa si és còmode per a la UECO.","El temps de resposta determina la finestra d'acceptació."],
  ["Programem els reflexos","Reflexos · atenció","Aleatorietat i mesura del temps","El programa selecciona un objectiu i un retard variable. Amb millis() podem comptar el temps entre estímul i resposta.","Dissenya deu rondes amb temps d'espera diferents. Registra encerts i temps de reacció, i proposa un ajust de dificultat.","L'aleatorietat evita anticipar sempre el mateix estímul."]
].map(([title,short,area,theory,experiment,answer],i)=>newChallenge(title,short,area,`Desenvolupem i comprovem el mode ${short.toLowerCase()}.`,`<p>${theory}</p>`,`${program.work}<div class="think-card"><b>Experimentació</b>${experiment}</div>`,`<p>${experiment} Guarda els resultats al quadern de projecte.</p>`,{q:"Quina idea explica este programa?",options:[answer,"El selector alimenta els botons","El programa necessita canviar el pinout del transistor"],answer:0,ok:"Correcte. Justifica-ho amb el programa."},`<h3>${area}</h3><p>${theory}</p><p>Identifica en el codi la funció ${['memoryGame','rhythmGame','reflexGame'][i]} i subratlla les instruccions que controlen la repetició, la resposta i el final. Modifica un paràmetre en una còpia i compara el resultat abans i després.</p>`,8));
const experimentButtons={...oldSteps[2],title:"Experimentem amb els polsadors",short:"Polsadors, mesures i Arduino",intro:"Identifiquem els contactes, mesurem els LED i comprovem les entrades digitals.",build:oldSteps[2].build+oldSteps[1].build+oldSteps[3].build,theory:oldSteps[2].theory+oldSteps[1].theory+oldSteps[3].theory,work:oldSteps[2].work+oldSteps[1].work+oldSteps[3].work+`<h4>Consum experimental dels quatre LEDs</h4><p>Introduïx només dades mesurades a la taula. P = V × I; per convertir mA a A dividim per 1000.</p><table class="wiring"><thead><tr><th>LED</th><th>Tensió V</th><th>Intensitat mA</th><th>Potència W</th></tr></thead><tbody>${['Roig','Verd','Groc','Blau'].map((c,i)=>`<tr><td>${c}</td><td><input aria-label="Tensió ${c}" data-note="measure-v-${i}" type="number" step="any" min="0" class="measure-input"></td><td><input aria-label="Intensitat ${c}" data-note="measure-i-${i}" type="number" step="any" min="0" class="measure-input"></td><td id="measure-p-${i}">—</td></tr>`).join('')}</tbody></table><p id="measure-total">Total: pendent de mesures.</p>`,test:oldSteps[2].test+oldSteps[1].test+oldSteps[3].test};
const ordered = [needs,{...oldSteps[0],title:"Investiguem els components",work:oldSteps[0].work+`<h4>Fitxa d'investigació</h4><p>Consulta les fitxes tècniques i anota fabricant, referència, tensió nominal i font consultada. Compara el LED antic de 12 V amb el de 5 V i justifica el canvi.</p>`},design,experimentButtons,oldSteps[4],oldSteps[5],oldSteps[6],...gameChallenges,oldSteps[7],oldSteps[10],oldSteps[9],oldSteps[11],docs];
const learning = ["Identificar necessitats reals i establir requisits d'accessibilitat.","Buscar informació fiable i interpretar especificacions tècniques.","Representar una solució amb esbossos i dimensions i organitzar tasques.","Diferenciar tensió, intensitat, resistència i potència; mesurar i llegir entrades.","Entendre la commutació, polaritat i protecció de les eixides.","Interpretar senyals digitals, àudio i comunicació sèrie.","Interpretar continuïtat, entrades digitals i condicionals.","Emmagatzemar seqüències i comparar respostes amb vectors i bucles.","Representar patrons i controlar la temporització.","Usar aleatorietat i comprovar el temps de resposta.","Analitzar potència, consum i autonomia mitjançant mesures.","Fabricar amb seguretat una caixa ergonòmica i reparable.","Integrar i depurar subsistemes de manera ordenada.","Validar l'accessibilitat i el funcionament amb usuaris reals.","Comunicar i documentar decisions, proves i autoria."];
const evidence = ["Full de requisits contrastats","Fitxes de components amb fonts","Esbós acotat i pla de treball","Taula de mesures i prova de pulsacions","Esquema validat i justificació del transistor","Prova de so i registre de connexions","Mapa de continuïtat i prova de modes","Algoritme, codi i prova de memòria","Patró temporal, codi i proves","Registre de temps de resposta i codi","Registre de consum i autonomia","Plànol, fotografia o esbós i llista de seguretat","Diari d'incidències i proves d'integració","Fitxa de validació i proposta de millora","Memòria tècnica i presentació"];
ordered.forEach((s,i)=>{s.build=`<div class="learn-box"><b>Què aprendrem?</b><p>${learning[i]}</p></div>${s.build}`;s.test+=`<div class="pending-card"><b>DOCUMENTA EL REPTE</b><p>Evidència: ${evidence[i]}.</p><textarea data-note="evidence-${i}" aria-label="Evidència del repte" placeholder="Anota el resultat, què has aprés i què queda per revisar."></textarea></div>`;});
steps.splice(0,steps.length,...ordered);
steps[13].test=steps[13].test.replace('<button id="finishProject">Marca el projecte com a validat</button>','<p>Marca el repte com a completat quan totes les proves estiguen superades.</p>');

function codeBlock(label, code){return `<div class="code-wrap"><div class="code-top"><span>${label}</span><button class="copy-btn">Copia el codi</button></div><pre><code>${escapeHtml(code)}</code></pre></div>`}
function escapeHtml(s){return s.replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;")}

const state = JSON.parse(localStorage.getItem("simon-kit-state")||'{"step":0,"checks":{},"notes":{},"done":{}}');
if(state.version!==2){const map=[1,3,3,3,4,5,6,10,7,12,11,13];const prev=state.done;state.done={};for(const [i,target] of map.entries())if(prev[i]&&![1,2,3,8].includes(i))state.done[target]=true;state.step=map[state.step]??0;state.version=2;}
const save=()=>localStorage.setItem("simon-kit-state",JSON.stringify(state));
const nav=document.getElementById("stepNav"), content=document.getElementById("stepContent");

function renderNav(){nav.innerHTML=steps.map((s,i)=>`<button class="step-link ${i===state.step?'active':''} ${state.done[i]?'done':''}" data-goto="${i}"><span class="num">${state.done[i]?'✓':String(i+1).padStart(2,'0')}</span><span class="name">${s.short}</span><span class="tick">${state.done[i]?'●':''}</span></button>`).join("");updateProgress()}
function section(icon,title,html){return `<section class="section-block"><div class="section-title"><span>${icon}</span><h3>${title}</h3></div>${html}</section>`}
function renderStep(i,scroll=true){state.step=Math.max(0,Math.min(steps.length-1,i));save();const s=steps[state.step];content.style.setProperty("--accent",s.accent);content.innerHTML=`<header class="lesson-head"><span class="lesson-kicker">PAS ${String(state.step+1).padStart(2,'0')} · ${s.area.toUpperCase()}</span><h2>${s.title}</h2><p>${s.intro}</p><div class="lesson-meta"><span>◷ ${s.time}</span><span>◉ Pas ${state.step+1} de ${steps.length}</span></div></header><div class="lesson-body">${section("⌁","Què construirem?",s.build)}${section("?","Entén què està passant",s.theory)}${section("⚒","Mans a l'obra",s.work)}${section("✓","Prova que funciona",s.test)}${section("✦","Pensa i respon",`<div id="quizHere"></div>`)}<section class="section-block"><div class="complete-box"><b>Quan acabes este pas…</b><p>Marca'l com a completat. Sempre podràs tornar i editar les anotacions.</p><button id="completeStep">${state.done[state.step]?'Pas completat ✓':'Marca com a completat'}</button></div></section></div>`;restoreInputs();renderQuiz(s.quiz);bindDynamic();renderNav();document.getElementById("prevBtn").disabled=state.step===0;document.getElementById("nextBtn").textContent=state.step===steps.length-1?"Torna a l'inici":"Pas següent";if(scroll) content.scrollIntoView({behavior:"smooth",block:"start"})}
function renderQuiz(q){const t=document.getElementById("quizTemplate").content.cloneNode(true),fs=t.querySelector("fieldset");fs.querySelector("legend").textContent=q.q;fs.querySelector(".quiz-options").innerHTML=q.options.map((o,i)=>`<label><input type="radio" name="q${state.step}" value="${i}"><span>${o}</span></label>`).join("");fs.querySelector(".check-answer").onclick=()=>{const v=fs.querySelector("input:checked"),f=fs.querySelector(".quiz-feedback");if(!v){f.textContent="Tria una resposta abans de comprovar.";f.className="quiz-feedback bad";return}const ok=+v.value===q.answer;f.textContent=ok?q.ok:"Encara no. Torna a llegir «Entén què està passant» i prova una altra opció.";f.className=`quiz-feedback ${ok?'ok':'bad'}`};document.getElementById("quizHere").appendChild(t)}
function bindDynamic(){document.querySelectorAll(".copy-btn").forEach(b=>b.onclick=async()=>{const code=b.closest(".code-wrap").querySelector("code").textContent;await navigator.clipboard.writeText(code);const old=b.textContent;b.textContent="Copiat ✓";setTimeout(()=>b.textContent=old,1500)});document.getElementById("completeStep").onclick=()=>{state.done[state.step]=!state.done[state.step];save();renderStep(state.step,false)};document.querySelectorAll("[data-check]").forEach(c=>c.onchange=()=>{state.checks[c.dataset.check]=c.checked;save();updateProgress()});document.querySelectorAll("[data-note]").forEach(n=>n.oninput=()=>{state.notes[n.dataset.note]=n.value;save()});document.getElementById("finishProject")?.addEventListener("click",()=>{state.done[steps.length-1]=true;save();renderStep(steps.length-1,false)})}
function restoreInputs(){document.querySelectorAll("[data-check]").forEach(c=>c.checked=!!state.checks[c.dataset.check]);document.querySelectorAll("[data-note]").forEach(n=>n.value=state.notes[n.dataset.note]||"")}
function updateProgress(){const pct=Math.round(Object.keys(state.done).filter(k=>state.done[k]).length/steps.length*100);document.getElementById("progressText").textContent=pct+"%";document.getElementById("progressBar").style.width=pct+"%"}
document.addEventListener("click",e=>{const b=e.target.closest("[data-goto]");if(b){renderStep(+b.dataset.goto);document.getElementById("sidebar").classList.remove("open")}});
document.getElementById("prevBtn").onclick=()=>renderStep(state.step-1);document.getElementById("nextBtn").onclick=()=>state.step===steps.length-1?window.scrollTo({top:0,behavior:"smooth"}):renderStep(state.step+1);document.getElementById("continueBtn").onclick=()=>renderStep(state.step);document.getElementById("menuBtn").onclick=()=>{const open=document.getElementById("sidebar").classList.toggle("open");document.getElementById("menuBtn").setAttribute("aria-expanded",open)};document.getElementById("resetBtn").onclick=()=>{if(confirm("Vols esborrar el progrés, les comprovacions i les anotacions d'este navegador?")){localStorage.removeItem("simon-kit-state");location.reload()}};
document.querySelectorAll(".simon-btn").forEach(b=>b.onclick=()=>{b.classList.add("lit");setTimeout(()=>b.classList.remove("lit"),250)});
document.querySelectorAll('[data-goto="1"]').forEach(b=>b.dataset.goto="3");
document.querySelector(".hero-chips span").textContent="15 reptes";
document.querySelector(".hero-copy .eyebrow").textContent="UECO · TECNOLOGIA I DIGITALITZACIÓ · EQUIP ROIG · 3r ESO A";
document.addEventListener("input",e=>{if(e.target.classList.contains("measure-input"))updateMeasures()});
function updateMeasures(){let completed=0,totalI=0,totalP=0;for(let i=0;i<4;i++){const v=document.querySelector(`[data-note="measure-v-${i}"]`),a=document.querySelector(`[data-note="measure-i-${i}"]`),out=document.getElementById(`measure-p-${i}`);if(!v||!a||!out)return;if(v.value!==""&&a.value!==""&&v.validity.valid&&a.validity.valid){const p=Number(v.value)*Number(a.value)/1000;out.textContent=p.toFixed(3);completed++;totalI+=Number(a.value);totalP+=p}else out.textContent="—"}document.getElementById("measure-total").textContent=completed===4?`Total mesurat: ${totalI.toFixed(2)} mA · ${totalP.toFixed(3)} W`:`Total: pendent (${completed}/4 mesures completes).`}
const stepObserver=new MutationObserver(()=>{if(document.querySelector(".measure-input"))updateMeasures()});stepObserver.observe(content,{childList:true});
const theoryModal=document.getElementById("theoryModal"),theoryModalTitle=document.getElementById("theoryModalTitle"),theoryModalBody=document.getElementById("theoryModalBody");
document.addEventListener("click",e=>{const b=e.target.closest("[data-deep]");if(!b)return;const d=deepTheory[+b.dataset.deep];theoryModalTitle.textContent=d.title;theoryModalBody.innerHTML=d.html;theoryModal.showModal()});
document.getElementById("closeTheory").onclick=()=>theoryModal.close();
theoryModal.addEventListener("click",e=>{if(e.target===theoryModal)theoryModal.close()});
renderStep(state.step,false);
