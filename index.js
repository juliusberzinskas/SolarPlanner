async function initMap() {
  //pagrindine funkcija kuri tiesiog sukuria pati zemelapi i musu html'o diva

  const myLatlng = { lat: -25.363, lng: 131.044 }; //klasem paduodam position tokius
  const { Map } = await google.maps.importLibrary("maps"); //issicallinam reikalinga biblioteka
  const { AdvancedMarkerElement } = await google.maps.importLibrary("marker");

  const map = new google.maps.Map(document.getElementById("map"), {
    //sukuriam nauja zemelapio objekta, pirmas parametras yra html containeris kuriame ir bus
    //pats zemelapis.
    zoom: 4, //mazdaug kiek prisitraukes prie musu zemelapio centro
    center: myLatlng, //galima centra arba sitaip pasiduot kaip maza objektuka arba tiesiog atskirai lat: x, lat: y
  });

  let infoWindow = new google.maps.InfoWindow({
    content: "Paspauskite ", //sukurrtas info laukelis
    position: myLatlng,
  });

  infoWindow.open(map); //info laukelio inicializavimas

  let a = 0; //pradiniai duomenys, 'a' tai inkrementuojam kad skaiciuot taskus ir surinkus tam tikra skaiciu nebeleistu deti tasku
  let full = false;

  map.addListener("click", (mapsMouseEvent) => {
    //funkcija, kuri ivyksta paspaudus ant zemelapio
    infoWindow.close(); //uzsidaro langelis

    if (a > 3) {
      window.alert("Per daug"); //kai suskaiciuoja taskus pakeicia full reiksme kad nebeleistu kurti daugiau tasku
      full = true;
    }
    //t
    if (full == true) {
      console.log("nededu markerio");
    } else {
      console.log("dedu markeri");
      new google.maps.Marker({
        //sukuria pati objekta - markeri
        position: mapsMouseEvent.latLng,
        map,
      });
      a++;
    }
  });
}

initMap();
