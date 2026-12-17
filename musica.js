// Estribillo de Cascabeles en do mayor. Cada carácter dura medio pulso.
const music = document.querySelector('#music');
let audio;
let song;

function createSong(context) {
  const bells = [
    'E-E-E---','E-E-E---','E-G-C-D-','E-------',
    'F-F-F-F-','F-E-E-EE','E-D-D-E-','D---G---',
    'E-E-E---','E-E-E---','E-G-C-D-','E-------',
    'F-F-F-F-','F-E-E-EE','G-G-F-D-','C-------',
  ];
  // Noche de paz en 6/8. Las minúsculas indican la octava superior.
  const night = [
    'G--AG-E-----','G--AG-E-----','d---d-B-----','c---c-G-----',
    'A---A-c--BA-','G--AG-E-----','A---A-c--BA-','G--AG-E-----',
    'd---d-f--dB-','c-----e-----','c-G-E-G--FD-','C-----------',
  ];
  const bars = [...bells,...night];
  const chords = 'CCCCFCGGCCCCFCGC'+'CCGCFCFCGCGC';
  const notes = {C:72,D:74,E:76,F:77,G:79,A:81,B:83,c:84,d:86,e:88,f:89};
  const beat = 60/108;
  const rate = context.sampleRate;
  const buffer = context.createBuffer(1,Math.round((bells.length*4+night.length*6)*beat*rate),rate);
  const samples = buffer.getChannelData(0);

  function chime(midi,start,volume) {
    const step = 2*Math.PI*440*2**((midi-69)/12)/rate;
    const offset = Math.round(start*rate);
    for (let i=0; i<rate*1.8; i++) {
      const t = i/rate;
      const phase = i*step;
      const tone = Math.sin(phase) + .22*Math.sin(2*phase)
                   + .14*Math.sin(3.01*phase)*Math.exp(-6*t);
      const envelope = Math.min(1,t/.008)*Math.exp(-4*t);
      // Conservar la resonancia de las últimas notas al repetir el compás.
      samples[(offset+i)%samples.length] += volume*tone*envelope;
    }
  }

  let start = 0;
  bars.forEach((bar,index) => {
    const quiet = index >= bells.length;
    const root = notes[chords[index]]-24;
    const bass = quiet ? [root,root+7,root+12,root+16,root+12,root+7] : [root,root+7,root+12,root+7];
    bass.forEach((note,i) => chime(note,start+i*beat,.067));
    [...bar].forEach((note,i) => {
      if (note !== '-') chime(notes[note],start+i*beat/2,quiet ? .12 : .165);
    });
    start += bar.length*beat/2;
  });
  const source = context.createBufferSource();
  source.buffer = buffer;
  source.loop = true;
  source.connect(context.destination);
  source.start();
  return source;
}

music.onclick = async () => {
  music.disabled = true;
  try {
    audio ??= new AudioContext();
    if (song && audio.state === 'running') {
      await audio.suspend();
    } else {
      await audio.resume();
      song ??= createSong(audio);
    }
    const enabled = audio.state === 'running';
    music.setAttribute('aria-pressed',String(enabled));
    music.title = enabled ? 'Apagar música' : 'Encender música';
  } catch (error) {
    music.title = 'Audio no disponible. Pulsa para reintentar';
    console.error(error);
  } finally {
    music.disabled = false;
  }
};
