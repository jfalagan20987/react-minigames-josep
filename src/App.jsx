import { useEffect, useState, useRef } from 'react';
import './App.css';
import Carta from './components/Carta';
import Popup from './components/Popup';
import Ruleta from './components/Ruleta';

function App() {

  //Constantes cartas
  const [cartas, setCartas] = useState([]);
  const [turnos, setTurnos] = useState(0);
  const [primeraEleccion, setPrimeraEleccion] = useState(null);
  const [segundaEleccion, setSegundaEleccion] = useState(null);
  const [deshabilitado, setDeshabilitado] = useState(false);
  const [imagenes, setImagenes] = useState([]);
  const [tiempo, setTiempo] = useState(45);
  const [juegoPerdido, setJuegoPerdido] = useState(false);

  //Constantes ruleta
  const [juegoGanado, setJuegoGanado] = useState(false);
  const [mostrarRuleta, setMostrarRuleta] = useState(false);
  const [mostrarPopupGanado, setMostrarPopupGanado] = useState(false);

  //Useref para controlar la cuenta atrás
  const timerRef = useRef(null);

  //Simulo el usuario
  const [userId, setUserId] = useState(null);

  useEffect(() => {
    let id = localStorage.getItem("shift_user_id");

    if (!id) {
      id = "user_" + crypto.randomUUID();
      localStorage.setItem("shift_user_id", id);
    }

    setUserId(id);

  }, []);

  //Almacenamos las cartas con una llamada a la base de datos
  useEffect(() => {
    fetch('https://remotehost.es/student012/shop/backend/db/get_products_api.php')
      .then(response => response.json())
      .then(data => {
        const getImagenesCartas = data.map(producto => ({
          src: `${producto.image_path}`
        }));

        setImagenes(getImagenesCartas);
      })
      .catch(error => console.error('Error cargando imágenes:', error));
  }, []);

  //Controlamos qué ocurre si ganamos
  useEffect(() => {
    if (cartas.length > 0 && cartas.every(carta => carta.encontrada)) {
      setJuegoGanado(true);
      setMostrarPopupGanado(true);
      setJuegoPerdido(false);

      //Paramos cuenta atrás
      clearInterval(timerRef.current);
    }
  }, [cartas]);


  useEffect(() => {
    //Si no hay partida activa, no hacer nada
    if (cartas.length === 0) return;

    //Parar cuenta atrás cuando acaba la partida para evitar que salte el popup de derrota cuando ganamos
    if (juegoGanado || juegoPerdido || mostrarRuleta) {
      clearInterval(timerRef.current);
      return;
    }

    clearInterval(timerRef.current);

    //Creamos nueva cuenta atrás
    timerRef.current = setInterval(() => {

      setTiempo(tiempo => {

        if (tiempo <= 1) {

          clearInterval(timerRef.current);

          setJuegoPerdido(true);
          setJuegoGanado(false);
          setDeshabilitado(true);

          return 0;
        }

        return tiempo - 1;
      });

    }, 1000);

    //Reseteo de la cuenta atrás
    return () => clearInterval(timerRef.current);

  }, [cartas, juegoGanado, juegoPerdido, mostrarRuleta]);

  //Selección aleatoria de las cartas - No queremos todas, ya que son demasiados productos
  const cartasAleatorias = (array, cantidad) => {
    return [...array]
      .sort(() => Math.random() - 0.5)
      .slice(0, cantidad);
  };

  //Test hardcoded
  /* const getImagenesCartas = [
    {"src": "/public/img/adidas-ae-2_1-1.jpg"},
    {"src": "/public/img/adidas-harden-9_1-1.jpg"},
    {"src": "/public/img/curry-4_1-1.jpg"},
    {"src": "/public/img/jordan-giannis-immortality-4_1-1.jpg"},
    {"src": "/public/img/jordan-luka_1-1.jpg"},
    {"src": "/public/img/jordan-tatum-3_1-1.jpg"},
    {"src": "/public/img/jordan-zion-4.jpg"},
    {"src": "/public/img/kd-18_1-1.jpg"},
    {"src": "/public/img/lebron-9_1-1.jpg"},
    {"src": "/public/img/nike-book-1_1-1.jpg"},
    {"src": "/public/img/nike-kobe-9_1-1.jpg"},
    {"src": "/public/img/nike-zoom-freak-5_1-1.jpg"},
    {"src": "/public/img/reebok-shaqattaq_1-1.jpg"},
    {"src": "/public/img/shai001_1-1.jpg"}
  ]; */

  //Barajamos las cartas y especificamos que queremos seleccionar 6
  const barajarCartas = () => {
    clearInterval(timerRef.current);

    const seisCartas = cartasAleatorias(imagenes, 6);

    const cartasBarajadas = [...seisCartas, ...seisCartas]
      .sort(() => Math.random() - 0.5)
      .map(carta => ({ ...carta, id: Math.random() }));

    setCartas(cartasBarajadas);
    setTurnos(0);

    setTiempo(45);
    setJuegoPerdido(false);
    setJuegoGanado(false);
    setDeshabilitado(false);
  };

  //Elección
  const handleEleccion = (carta) => {
    if (carta === primeraEleccion || carta.encontrada) return; //Esto evita el bug de destapar la pareja con doble click rápido

    primeraEleccion ? setSegundaEleccion(carta) : setPrimeraEleccion(carta);
  };

  //Reseteo
  const reset = () => {
    setPrimeraEleccion(null);
    setSegundaEleccion(null);
    setTurnos(turnosPrevios => turnosPrevios + 1);
    setDeshabilitado(false);
  };

  //Control de acierto o fallo
  useEffect(() => {
    if(primeraEleccion && segundaEleccion){
      setDeshabilitado(true);

      if(segundaEleccion.src === primeraEleccion.src){
        setCartas(cartasPrevias => {
          return cartasPrevias.map((carta) => {
            if(carta.src === primeraEleccion.src){
              return {...carta, encontrada: true}
            }else{
              return carta;
            }
          });
        });
        reset();
      } else{
        setTimeout(() => {
          reset();
        }, 1000)
      }
    }
  },[primeraEleccion, segundaEleccion]);

  //Constante para abrir la ruleta
  const abrirRuleta = () => {
    setMostrarPopupGanado(false);
    setMostrarRuleta(true);
  };

  return (
    <div>
      <h1>Card Match Minigame</h1>
      <button className='newGame' onClick={barajarCartas}><span>NEW GAME</span></button>

      <div>
        <p>Turns: {turnos}</p>
        <p>Tiempo: {tiempo}s</p>
      </div>
      <div className="container-cartas">
        {
          cartas.map((carta) => (
            <Carta
              carta={carta}
              key={carta.id}
              handleEleccion={handleEleccion}
              volteada={carta===primeraEleccion || carta===segundaEleccion || carta.encontrada}
              deshabilitado={deshabilitado}
            />
          ))
        }
      </div>

      {mostrarPopupGanado &&(
        <Popup
          titulo="¡Has ganado!"
          mensaje="¡Ahora puedes obtener un premio en la ruleta!"
          botones={[
            {
              texto: "Ir a la Ruleta",
              onClick: abrirRuleta
            }
          ]}
        />
      )}

      {juegoPerdido && (
        <Popup
          titulo="Tiempo agotado :("
          mensaje="Has perdido la partida..."
          botones={[
            {
              texto: "Jugar otra vez",
              onClick: barajarCartas
            }
          ]}
        />
      )}

      {mostrarRuleta && (
        <Ruleta 
          onCerrar={() => {setMostrarRuleta(false)}} 
          usuario={userId}
        />
      )}
    </div>
  )
}

export default App
