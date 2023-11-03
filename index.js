

async function initMap() {   //pagrindine funkcija kuri tiesiog sukuria pati zemelapi i musu html'o diva

  const myLatlng = {lat: -25.363, lng: 131.044};     //klasem paduodam position tokius
  const { Map } = await google.maps.importLibrary("maps");  //issicallinam reikalinga biblioteka
  const { AdvancedMarkerElement } = await google.maps.importLibrary("marker");

  const map = new google.maps.Map(document.getElementById("map"), {    
     //sukuriam nauja zemelapio objekta, pirmas parametras yra html containeris kuriame ir bus
     //pats zemelapis.
    zoom: 4,   //mazdaug kiek prisitraukes prie musu zemelapio centro
    center: myLatlng, //galima centra arba sitaip pasiduot kaip maza objektuka arba tiesiog atskirai lat: x, lat: y
  });

  let infoWindow = new google.maps.InfoWindow({
    content: "Paspauskite ",
    position: myLatlng,
  });

  infoWindow.open(map);

  map.addListener("click", (mapsMouseEvent) => {
    
    if(b>4){
      let infoWindow = new google.maps.InfoWindow({
        content: "Jau sukurti 4 taskai",
        position: myLatlng,
      });
    };

    infoWindow.close();
    const koordinates = [];

    for(let i = 0; i<4;i++){
      koordinates[i] = mapsMouseEvent.latLng;
    };

    for(let i = 0; i<4;i++){
      new google.maps.Marker({
        position: koordinates[i],
        map,
      });
      
    };

    
  });


 }

initMap();