'use client';

import { useEffect, useRef, useState } from 'react';
import { end, message, popupNote, total } from './mensagens';

const pad = (n) => String(n).padStart(2, '0');
const secondsLeft = () => Math.ceil(Math.max(0, end - Date.now()) / 1000);

export default function Countdown() {
  // null até montar no navegador: o servidor não sabe a hora do visitante.
  const [s, setS] = useState(null);
  const [pop, setPop] = useState({ title: '', note: '' });
  const [sound, setSound] = useState(false);
  const [link, setLink] = useState('');
  const [copyLabel, setCopyLabel] = useState('Copiar link');

  const popRef = useRef(null);
  const howRef = useRef(null);
  const linkRef = useRef(null);
  const audio = useRef(null);
  const prevHour = useRef(null);

  const ready = s !== null;
  const h = ready ? Math.ceil(s / 3600) : null;

  useEffect(() => {
    const tick = () => setS(secondsLeft());
    setLink(window.location.origin + window.location.pathname);
    tick();
    const id = setInterval(tick, 250);
    document.addEventListener('visibilitychange', tick);
    return () => {
      clearInterval(id);
      document.removeEventListener('visibilitychange', tick);
    };
  }, []);

  function bell() {
    const ac = audio.current;
    if (!ac) return;
    [0, 0.35, 0.7].forEach((t) => {
      const osc = ac.createOscillator();
      const gain = ac.createGain();
      const at = ac.currentTime + t;
      osc.frequency.value = 1175;
      gain.gain.setValueAtTime(0.25, at);
      gain.gain.exponentialRampToValueAtTime(0.001, at + 0.9);
      osc.connect(gain).connect(ac.destination);
      osc.start(at);
      osc.stop(at + 0.9);
    });
  }

  function showPopup() {
    if (h === null) return;
    setPop({ title: message(h), note: popupNote(h) });
    if (howRef.current.open) howRef.current.close();
    if (!popRef.current.open) popRef.current.showModal();
  }

  // O coelho aparece ao abrir a página e a cada hora cheia.
  useEffect(() => {
    if (h === null || h === prevHour.current) return;
    const first = prevHour.current === null;
    prevHour.current = h;
    showPopup();
    if (!first && sound) bell();
  }, [h]);

  async function toggleSound() {
    if (sound) {
      setSound(false);
      return;
    }
    try {
      audio.current = audio.current || new AudioContext();
      await audio.current.resume();
      setSound(true);
      bell();
    } catch {
      setSound(false);
    }
  }

  async function copyLink() {
    linkRef.current.select();
    try {
      await navigator.clipboard.writeText(link);
      setCopyLabel('Link copiado!');
    } catch {
      setCopyLabel('Link selecionado: aperte Ctrl+C');
    }
  }

  const toNext = ready ? s % 3600 || 3600 : 0;
  const units = [
    [ready ? Math.floor(s / 86400) : '–', 'dias'],
    [ready ? pad(Math.floor(s / 3600) % 24) : '––', 'horas'],
    [ready ? pad(Math.floor(s / 60) % 60) : '––', 'minutos'],
    [ready ? pad(s % 60) : '––', 'segundos'],
  ];

  let nextText = '';
  let leftText = '';
  if (ready) {
    nextText = s
      ? `O coelho volta em ${pad(Math.floor(toNext / 60))}:${pad(toNext % 60)}.`
      : 'Pode guardar o relógio e comemorar.';
    leftText = h
      ? `Cada barrinha é uma hora até a virada. ${h === 1 ? 'Resta 1' : `Restam ${h}`}, contando esta.`
      : 'Todas as horas se foram. Bem-vindo, 2027!';
  }

  const pipClass = (i) => {
    if (!ready) return undefined;
    if (i < total - h) return 'gone';
    return i === total - h ? 'now' : undefined;
  };

  return (
    <>
      <main>
        <h1>{h === 0 ? 'Feliz Ano-Novo, Newt!' : 'Newt, o tempo está acabando'}</h1>
        <div className="top">
          <img
            className="sticker"
            src="/coelho.png"
            alt="Coelho branco de casaco azul apontando para um relógio de bolso"
          />
          <div className="bubble">
            <p className="say">{ready ? message(h) : ''}</p>
            <p>{nextText}</p>
          </div>
        </div>
        <div className="clock" role="timer" aria-label="Tempo até 1º de janeiro de 2027">
          {units.map(([value, label]) => (
            <div key={label}>
              <b>{value}</b>
              <span>{label}</span>
            </div>
          ))}
        </div>
        <p className="left">{leftText}</p>
        <div id="pips" aria-hidden="true">
          {Array.from({ length: total }, (_, i) => (
            <i key={i} className={pipClass(i)} />
          ))}
        </div>
        <div className="acts">
          <button className="main" onClick={showPopup}>Ver o aviso desta hora</button>
          <button aria-pressed={sound} onClick={toggleSound}>
            {sound ? 'Desligar o sininho' : 'Ligar o sininho'}
          </button>
          <button onClick={() => howRef.current.showModal()}>Abrir junto com o navegador</button>
        </div>
        <p className="note">
          O coelho aparece sempre que você entra e a cada hora cheia, com a página aberta.
        </p>
      </main>

      <dialog ref={popRef} aria-labelledby="ptext">
        <img className="sticker" src="/coelho.png" alt="" />
        <h2 id="ptext">{pop.title}</h2>
        <p>{pop.note}</p>
        <button className="main" onClick={() => popRef.current.close()}>Já vi, coelho!</button>
      </dialog>

      <dialog id="how" ref={howRef} aria-labelledby="ht">
        <h2 id="ht">Abrir junto com o navegador</h2>
        <p>É só configurar uma vez, no computador. Copie o link e siga os passos do seu navegador.</p>
        <label htmlFor="link">Link do contador</label>
        <input id="link" ref={linkRef} readOnly value={link} />
        <button className="main" style={{ marginBottom: 22 }} onClick={copyLink}>{copyLabel}</button>
        <h3>Chrome</h3>
        <ol>
          <li>Abra Configurações e entre em “Inicialização”.</li>
          <li>Marque “Abrir uma página específica ou um conjunto de páginas”.</li>
          <li>Clique em “Adicionar uma nova página” e cole o link.</li>
        </ol>
        <h3>Edge</h3>
        <ol>
          <li>Abra Configurações e entre em “Iniciar, página inicial e novas guias”.</li>
          <li>Em “Quando o Edge é iniciado”, marque “Abrir estas páginas”.</li>
          <li>Adicione uma nova página e cole o link.</li>
        </ol>
        <h3>Firefox</h3>
        <ol>
          <li>Abra Configurações e entre em “Início”.</li>
          <li>Na página inicial, escolha “URLs personalizados” e cole o link.</li>
        </ol>
        <p>Os nomes podem mudar um pouco conforme a versão.</p>
        <button id="shut" onClick={() => howRef.current.close()}>Fechar</button>
      </dialog>
    </>
  );
}
