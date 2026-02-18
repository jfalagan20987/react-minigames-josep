import './Popup.css';

export default function Popup({ titulo, mensaje, botones = [] }) {
  return (
    <div className="popup">
      <div className="popup-content">

        <h2>{titulo}</h2>
        <p>{mensaje}</p>

        <div className="popup-buttons">

          {botones.map((boton, index) => (
            <button
              key={index}
              onClick={boton.onClick}
              className={boton.clase || ""}
            >
              {boton.texto}
            </button>
          ))}

        </div>

      </div>
    </div>
  );
}