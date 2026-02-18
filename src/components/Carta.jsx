import './Carta.css';
import fondo from '../assets/img/fondo.png';

export default function Carta({carta, handleEleccion, volteada, deshabilitado}){

  const handleClick = () => {
    if(!deshabilitado){
      handleEleccion(carta);
    }
  }

  return (
    <div className="carta">
      <div className={volteada ? "volteada" : ""}>
        <img className="delante" src={carta.src} />
        <img className='detras' src={fondo} onClick={handleClick} />
      </div>
    </div>
  )
}