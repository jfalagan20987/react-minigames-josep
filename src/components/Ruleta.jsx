import { db } from "../firebase/firebaseConfig";
import { collection, addDoc, serverTimestamp } from "firebase/firestore";

import { useState } from "react";
import "./Ruleta.css";

export default function Ruleta({ onCerrar, usuario }) {

  const [rotacion, setRotacion] = useState(0);
  const [girando, setGirando] = useState(false);
  const [resultado, setResultado] = useState(null);
  const [tiradaRealizada, setTiradaRealizada] = useState(false);

  const opciones = [
    "🎉 10% Descuento",
    "🎟️ Entrada Tour Bernabéu",
    "🚚 Envío Gratis",
    "🎁 5€ de Regalo",
    "🎟️ Entrada Tour Camp Nou",
    "😢 Vaya... No ha tocado nada",
    "🎉 5% Descuento",
    "🎁 10€ de Regalo"
  ];

  const angle = 360 / opciones.length;

  const girarRuleta = () => {
    if (girando || tiradaRealizada) return;

    setGirando(true);
    setResultado(null);

    const index = Math.floor(Math.random() * opciones.length);

    const vueltas = 5 * 360;

    // compensación para que coincida con la flecha superior
    const offset = 360 - (index * angle + angle / 2);

    const giroFinal = vueltas + offset;

    setRotacion(prev => prev + giroFinal);

    setTimeout(() => {
      setGirando(false);
      setTiradaRealizada(true);
      setResultado(opciones[index]);

      //Guardamos el premio en la base de datos
      if (usuario) {
        guardarPremio(usuario, opciones[index]);
      }
    }, 5000);
  };

  //Cómo guardo el premio en Firebase
  const guardarPremio = async (usuario, premio) => {
    try {
      await addDoc(collection(db, "premios"), {
        usuario: usuario,
        premio: premio,
        fecha: serverTimestamp()
      });
      console.log("Premio guardado en Firebase");
    } catch (error) {
      console.error("Error guardando premio:", error);
    }
  };

  return (
    <div className="popup">
      <div className="popup-content">

        <h2>Ruleta de Premios</h2>

        <div className="flecha">▼</div>

        <div
          className="ruleta"
          style={{ transform: `rotate(${rotacion}deg)` }}
        />

        <button
          onClick={girarRuleta}
          disabled={girando || tiradaRealizada}
        >
          {tiradaRealizada
            ? "Premio ya obtenido"
            : girando
            ? "Girando..."
            : "Girar Ruleta"}
        </button>

        <button className="cerrar-btn" onClick={onCerrar}>
          Cerrar
        </button>

        {resultado && (
          <p className="resultado">{resultado}</p>
        )}

      </div>
    </div>
  );
}
