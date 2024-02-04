var map = null; // globalus dinaminis zemelapis
var keyboard_listener = null; //reikalinga lstenerio panaikinimui

//globalios reiksmes
var koordinaciu_kvadratas = [];
var linijos;
var linijos_susidurimas_masyvas = [];
let infoWindow;
var markeriai = [];
var active_marker = null;
var area = new plotas();

var kliuciu_masyvas = [];
var id = 1;
var dabartine_kliutis = new kliutis();

var pazymTaipButton = document.getElementById("pazymTaip");

var GMGS = null;

//aktyvaus ir neactyvaus markerio paveiksliukai
const not_active_marker_icon =
  "http://maps.google.com/mapfiles/ms/icons/red-dot.png";
const active_marker_icon =
  "http://maps.google.com/mapfiles/ms/icons/green-dot.png";
const kliutis_marker_icon =
  "http://maps.google.com/mapfiles/ms/icons/blue-dot.png";
//REDAGUOTI NORINT PADIDINT AR SUMAZINTI MARKERIU LIMITA
const Markeriu_limitas = 4;

import {
  plotas,
  extra_Listener,
  kliutis,
  susidurimas,
} from "./Extra_funkcijos.js";

var map_listeneriai = [];
var formu_listeneriu_masyvas = [];

async function initMap(koordinates, zoom_level) {
  //pagrindine funkcija kuri tiesiog sukuria pati zemelapi i musu html"o diva
  //initMap() funkcija kvieciama kiekviena karta norint atnaujint zemelapi, perduodamos koordinates ir zoom lygis
  if (koordinates == null || zoom_level == null) {
    //pirmas zemelapio inicializavimas, default
    koordinates = { lat: 55.302, lng: 23.907 }; //klasem paduodam position tokius
    zoom_level = 6;
  }
  //inicializuojama reikalinga biblioteka
  const { AdvancedMarkerElement } = await google.maps.importLibrary("marker");
  GMGS = google.maps.geometry.spherical;

  map = new google.maps.Map(document.getElementById("map"), {
    //sukuriam nauja zemelapio objekta, pirmas parametras yra html containeris kuriame ir bus
    //pats zemelapis.
    zoom: zoom_level, //mazdaug kiek prisitraukes prie musu zemelapio centro
    center: koordinates, //galima centra arba sitaip pasiduot kaip maza objektuka arba tiesiog atskirai lat: x, lat: y
    mapTypeId: google.maps.MapTypeId.SATELLITE,
  });

  //funkcija kuri paspaudus delete panaikina 'active' markeri,
  //nubraizo naujas linijas ir apskaiciuoja nauja plota
  keyboard_listener = function (e) {
    if (e.code === "Delete") {
      if (active_marker != null && active_marker.get("id") == "markeris") {
        //panaikinamas markeris is bendro masyvo
        markeriai.splice(markeriai.indexOf(active_marker), 1);
        //markeris panaikinamas is zemelapio
        active_marker.setMap(null);
        //paskutinis markeris esantis masyve padaromas 'active'
        active_marker = markeriai[markeriai.length - 1];

        if (active_marker == null)
          active_marker =
            dabartine_kliutis.markeriai_kliutis[
              dabartine_kliutis.markeriai_kliutis.length - 1
            ];

        //atnaujinamas zemelapis
        atnaujinti_linijas();
        atnaujinti_kliuciu_linijas();
      } else if (active_marker != null) {
        var id = active_marker.get("id");

        kliuciu_masyvas.forEach((kliutis) => { // visi kliuties markeriai yra panaikinami
          if (kliutis.kliutis_id == id) {
            kliutis.markeriai_kliutis.forEach((markeris) => {
              markeris.setMap(null);
            });
            kliutis.markeriai_kliutis = [];

            active_marker = markeriai[markeriai.length - 1];

            //atnaujinamas zemelapis
            atnaujinti_linijas();
            atnaujinti_kliuciu_linijas();

            kliutis.reset();
            kliuciu_masyvas.splice(kliuciu_masyvas.indexOf(kliutis), 1);
            return;
          }
        });
      }
    }
  };

  document.addEventListener("keyup", keyboard_listener);

  // =======================================================
  //======================Pagrindine zona=============
  const map_listener_pagrindinis = (mapsMouseEvent) => {
    //funkcija, kuri ivyksta paspaudus ant zemelapio

    if (!pazymTaipButton.checked) {
      if (koordinaciu_kvadratas.length > Markeriu_limitas - 1) {
        window.alert("Markeriu limitas pasiektas"); //pasiekus "Markeriu_limitas" limita, nebeleidzia deti daugiau markeriu
      } else {
        const marker = new google.maps.Marker({
          //paspaudus sukuriamas markeris, kuri galima judinti
          draggable: true,
          icon: not_active_marker_icon,
          position: mapsMouseEvent.latLng,
          map,
          id: "markeris",
        });
        active_marker = marker;
        //pajudinus markeri atnaujinamas zemelapis
        marker.addListener("dragend", () => {
          active_marker = marker;
          atnaujinti_linijas();
          atnaujinti_kliuciu_linijas();
        });

        //paspaudunt ant markerio jis pazymimas kaip active
        marker.addListener("click", () => {
          active_marker = marker;
          atnaujinti_linijas();
          atnaujinti_kliuciu_linijas();
        });
        markeriai.push(marker);

        atnaujinti_linijas();
        atnaujinti_kliuciu_linijas();
      }
    }
  };
  map_listeneriai.push(map_listener_pagrindinis);
  //===================================================
  //=====================Kliuciu zona=================
  const map_listener_kliutis = (mapsMouseEvent) => {
    //funkcija, kuri ivyksta paspaudus ant zemelapio
    if (pazymTaipButton.checked) {
      if (
        dabartine_kliutis.koordinaciu_kvadratas_kliutis.length >
        Markeriu_limitas - 1
      ) {
        window.alert("Markeriu limitas pasiektas"); //pasiekus "Markeriu_limitas" limita, nebeleidzia deti daugiau markeriu
        dabartine_kliutis = dabartine_kliutis.set_done();
        id = kliuciu_masyvas.length + 1;
      } else {
        const marker = new google.maps.Marker({
          //paspaudus sukuriamas markeris, kuri galima judinti
          draggable: true,
          icon: kliutis_marker_icon,
          position: mapsMouseEvent.latLng,
          map,
          id: id,
        });
        active_marker = marker;
        //pajudinus markeri atnaujinamas zemelapis
        marker.addListener("dragend", () => {
          active_marker = marker;
          atnaujinti_linijas();
          atnaujinti_kliuciu_linijas();
        });

        //paspaudunt ant markerio jis pazymimas kaip active
        marker.addListener("click", () => {
          active_marker = marker;
          atnaujinti_linijas();
          atnaujinti_kliuciu_linijas();
        });
        // markeriai_kliutis.push(marker);
        dabartine_kliutis.markeriai_kliutis.push(marker);

        if (dabartine_kliutis.markeriai_kliutis.length == 1) {
          // tik naujas kliutis ideda i masyva
          dabartine_kliutis.kliutis_id = id;
          kliuciu_masyvas.push(dabartine_kliutis);
        }

        atnaujinti_linijas();
        atnaujinti_kliuciu_linijas();
      }
    }
  };
  map_listeneriai.push(map_listener_kliutis);

  map_listeneriai.forEach((Listener) => {
    google.maps.event.addListener(map, "click", Listener);
  });
}

//aktyvuoja neactyius listenerius, kad butu galima deti markerius ant nubraizytu formu
function activate_listeners() {
  formu_listeneriu_masyvas.forEach((Listener) => {
    map_listeneriai.forEach((element) => {
      if (Listener.active == false) {
        Listener.Listener.addListener("click", element);
      }
    });
    Listener.active = true;
  });
}

//===============Funkcijos apskaiciuoti figuru susidurima=================

function drawIntersectionArea(map, polygon) {
  var coords = polygon.getCoordinates().map(function (coord) {
    return { lat: coord.x, lng: coord.y };
  });

  var intersectionArea = new google.maps.Polygon({
    paths: coords,
    strokeColor: "#00FF00",
    strokeOpacity: 0.8,
    strokeWeight: 2,
    fillColor: "#00FF00",
    fillOpacity: 0.15,
  });
  intersectionArea.setMap(map);
  return intersectionArea;
}

function createJstsPolygon(geometryFactory, polygon) {
  var path = polygon.getPath();
  var coordinates = path.getArray().map(function name(coord) {
    return new jsts.geom.Coordinate(coord.lat(), coord.lng());
  });
  coordinates.push(coordinates[0]);
  var shell = geometryFactory.createLinearRing(coordinates);
  return geometryFactory.createPolygon(shell);
}
//======================================================================

function reset() {
  //nunulinamos reiksmes
  formu_listeneriu_masyvas = [];
  map_listeneriai = [];
  koordinaciu_kvadratas = [];
  linijos = null;
  linijos_susidurimas_masyvas = null;
  infoWindow = null;
  markeriai = [];
  active_marker = null;
  dabartine_kliutis.reset();
  if (keyboard_listener != null)
    //atidarius zemelapi naudojant nauja adresa, senas listeneris yra panaikinamas, kad nesidubliuotu
    document.removeEventListener("keyup", keyboard_listener);
  keyboard_listener = null;

  kliuciu_masyvas.forEach((kliutis) => {
    kliutis.reset();
  });
}

//=============================nupiesia kliuciu linijas===========================
function atnaujinti_kliuciu_linijas() {
  kliuciu_masyvas.forEach((kliutis) => {
    // koordinaciu_kvadratas_kliutis = []; //isvalomos senos koordinates
    kliutis.koordinaciu_kvadratas_kliutis = []; //asd

    // document.removeEventListener("click", test[1]);

    // if (linijos_kliutis != null) {
    //   linijos_kliutis.setMap(null); //panaikinamos senos linijos
    // }

    if (kliutis.linijos_kliutis != null) {
      kliutis.linijos_kliutis.setMap(null); //panaikinamos senos linijos
    }

    if (linijos_susidurimas_masyvas != null)
      linijos_susidurimas_masyvas.forEach((linija) => {
        if (linija != null) {
          linija.susidurimo_linija.setMap(null); //panaikinamos senos linijos
        }
      });

    if (infoWindow != null) infoWindow.close();

    for (var i = 0; i < kliutis.markeriai_kliutis.length; i++) {
      //gaunamos markerio koordinates ir jos idedamos i "koordinaciu_kvadratas" masyva
      const myLatlng = {
        lat: kliutis.markeriai_kliutis[i].position.lat(),
        lng: kliutis.markeriai_kliutis[i].position.lng(),
      };
      kliutis.koordinaciu_kvadratas_kliutis.push(myLatlng);
      kliutis.markeriai_kliutis[i].setIcon(kliutis_marker_icon);
    }

    if (active_marker != null && active_marker.get("id") == kliutis.kliutis_id)
      kliutis.markeriai_kliutis.forEach((marker) => {
        marker.setIcon(active_marker_icon);
      });

    //nupiesiama juosta jeigu koordinaciu yra 2 arba daugiau
    //uzpildomas plotas tarp liniju jei koordinaciu yra 3 arba daugiau
    if (kliutis.koordinaciu_kvadratas_kliutis.length > 1) {
      kliutis.linijos_kliutis = new google.maps.Polygon({
        //nupiesiama forma
        path: kliutis.koordinaciu_kvadratas_kliutis,
        strokeColor: "#1600dd",
        strokeOpacity: 0.8,
        strokeWeight: 2,
        fillColor: "white",
        fillOpacity: 0.25,
      });

      // test.push(new extra_Listener(kliutis.linijos_kliutis));
      // activate_listeners();

      kliutis.linijos_kliutis.setMap(map); // forma nupiesiama ant zemelapio

      if (kliutis.koordinaciu_kvadratas_kliutis.length > 2) {
        //apskaiciuojamas apytikslis formos plotas jei yra 3 linijos arba daugiau
        kliutis.area_kliutis = new plotas(
          Math.round(GMGS.computeArea(kliutis.linijos_kliutis.getPath()))
        );

        var bounds = new google.maps.LatLngBounds();
        kliutis.koordinaciu_kvadratas_kliutis.forEach((elementas) =>
          bounds.extend(elementas)
        ); //apskaiciuojamas formos centras

        if (infoWindow != null) infoWindow.close(); //jei yra, panaikinamas senas info langas
        infoWindow = new google.maps.InfoWindow({
          //sukuriamas info langas formos centre ir parasomas formos plotas
          content: kliutis.area_kliutis.ploto_eilute,
          position: bounds.getCenter(),
        });

        infoWindow.open(map);

        // infowindow parodomas paspaudus desini peles mygtuka
        kliutis.linijos_kliutis.addListener("contextmenu", (mapsMouseEvent) => {
          infoWindow.close();
          infoWindow = new google.maps.InfoWindow({
            //paspaudus ant formos, sukuriamas infowindow su formos plociu paspaudimo vietoje
            content: kliutis.area_kliutis.ploto_eilute,
            position: mapsMouseEvent.latLng,
          });

          infoWindow.open(map);
        });

        console.log("Kliutis " + kliutis.area_kliutis.ploto_eilute); // debug
      }
    }
    // ===============================Apskaiciuojamas susidurimas tarp liniju ir kliuciu==============
  });

  linijos_susidurimas_masyvas = []; // Initialize as an array if not already
  kliuciu_masyvas.forEach((kliutis) => {
    if (
      kliutis.koordinaciu_kvadratas_kliutis.length > 2 &&
      koordinaciu_kvadratas.length > 2
    ) {
      var geometryFactory = new jsts.geom.GeometryFactory();
      var figura = createJstsPolygon(geometryFactory, linijos);
      var figura_kliutis = createJstsPolygon(
        geometryFactory,
        kliutis.linijos_kliutis
      );

      try {
        var intersection = figura.intersection(figura_kliutis);

        linijos_susidurimas_masyvas.push(
          new susidurimas(drawIntersectionArea(map, intersection))
        );
      } catch (error) {
        console.log(error);
      }
    }
  });
  if (linijos_susidurimas_masyvas != null)
    linijos_susidurimas_masyvas.forEach((linija) => {
      try {
        linija.area = new plotas(
          Math.round(GMGS.computeArea(linija.susidurimo_linija.getPath()))
        );
        area = new plotas(area.plotas - linija.area.plotas);

        // infowindow parodomas paspaudus desini peles mygtuka
        linija.susidurimo_linija.addListener(
          "contextmenu",
          (mapsMouseEvent) => {
            infoWindow.close();
            infoWindow = new google.maps.InfoWindow({
              //paspaudus ant formos, sukuriamas infowindow su formos plociu paspaudimo vietoje
              content: linija.area.ploto_eilute,
              position: mapsMouseEvent.latLng,
            });

            infoWindow.open(map);
          }
        );
      } catch (error) {
        console.log(error);
      }
    });
}

//

//=================================nupiesia pagrindines linijas==========================
function atnaujinti_linijas() {
  koordinaciu_kvadratas = []; //isvalomos senos koordinates

  if (linijos != null) {
    linijos.setMap(null); //panaikinamos senos linijos
  }

  if (infoWindow != null) infoWindow.close();

  for (var i = 0; i < markeriai.length; i++) {
    //gaunamos markerio koordinates ir jos idedamos i "koordinaciu_kvadratas" masyva
    const myLatlng = {
      lat: markeriai[i].position.lat(),
      lng: markeriai[i].position.lng(),
    };
    koordinaciu_kvadratas.push(myLatlng);
    markeriai[i].setIcon(not_active_marker_icon);
  }
  if (active_marker != null) active_marker.setIcon(active_marker_icon);

  //nupiesiama juosta jeigu koordinaciu yra 2 arba daugiau
  //uzpildomas plotas tarp liniju jei koordinaciu yra 3 arba daugiau
  if (koordinaciu_kvadratas.length > 1) {
    linijos = new google.maps.Polygon({
      //nupiesiama forma
      path: koordinaciu_kvadratas,
      strokeColor: "#FF0000",
      strokeOpacity: 0.8,
      strokeWeight: 2,
      fillColor: "green",
      fillOpacity: 0.15,
    });

    formu_listeneriu_masyvas.push(new extra_Listener(linijos));
    activate_listeners();

    linijos.setMap(map); // forma nupiesiama ant zemelapio

    if (koordinaciu_kvadratas.length > 2) {
      //apskaiciuojamas apytikslis formos plotas jei yra 3 linijos arba daugiau
      area = new plotas(Math.round(GMGS.computeArea(linijos.getPath())));

      var bounds = new google.maps.LatLngBounds();
      koordinaciu_kvadratas.forEach((elementas) => bounds.extend(elementas)); //apskaiciuojamas formos centras

      if (infoWindow != null) infoWindow.close(); //jei egzistuoja, panaikinamas senas info langas
      infoWindow = new google.maps.InfoWindow({
        //sukuriamas info langas formos centre ir parasomas formos plotas
        content: area.ploto_eilute,
        position: bounds.getCenter(),
      });

      infoWindow.open(map);

      linijos.addListener("contextmenu", (mapsMouseEvent) => {
        infoWindow.close();
        infoWindow = new google.maps.InfoWindow({
          //paspaudus ant formos, sukuriamas infowindow su formos plociu paspaudimo vietoje
          content: area.ploto_eilute,
          position: mapsMouseEvent.latLng,
        });

        infoWindow.open(map);
      });

      console.log(area.ploto_eilute); // debug
    }
  }
}
//================================================================
//==========================update google map=====================
const gatves_adresas = document.getElementById("adresas");

function validate_address(adresas, callback) {
  //f-ja iskvieciama ivedus adresa ir paspaudus "testi"
  var geocoder = new google.maps.Geocoder();
  var address = adresas;

  geocoder.geocode({ address: address }, function (results, status) {
    if (status == google.maps.GeocoderStatus.OK) {
      gatves_adresas.style.borderColor = "#ddd";
      var latitude = results[0].geometry.location.lat(); // Gaunamos koordinates
      var longitude = results[0].geometry.location.lng(); // Gaunamos koordinates
      const myLatlng = { lat: latitude, lng: longitude };

      reset(); //perkraunamas zemelapis
      initMap(myLatlng, 20);
      callback(true); //sinkronizuojasi su pagrindine funkcija ir grazina boolean
    } else {
      console.log("Netinkamas adresas"); //debug
      gatves_adresas.style.borderColor = "RED"; // Nuspalvina raudonai langeli jei adresas yra netinkamas
      callback(false); //sinkronizuojasi su pagrindine funkcija ir grazina boolean
    }
  });
}

//================================================================
//======================Progress Bar==================================
const progress_bar = document.getElementById("progressbar");
const next = document.getElementsByClassName("next");
const previous = document.getElementsByClassName("prev");
const circle = document.querySelectorAll(".circle");

let current_active = 1; //dabartinis burbulas

function update_prograss_bar() {
  //uždeda papildoma klase circle
  circle.forEach((element) => (element.className = "circle"));
  for (let i = 0; i != current_active; i++) {
    circle[i].classList.add("active");
    for (let j = 0; j < i; j++) {
      circle[j].classList.add("done");
    }
  }
}

var myFunction_next = function () {
  // funkcija kuri padidina numeriuka, kai spaudziame testi
  if (current_active < circle.length) {
    current_active++;
    update_prograss_bar();
  }
};
var myFunction_prev = function () {
  // f-ja sumazina numeri, kai spaudziame atgal
  if (current_active != 1) {
    current_active--;
    update_prograss_bar();
  }
};

// for (var i = 0; i < next.length; i++) {
//   next[i].addEventListener("click", myFunction_next, false);
// }

for (var i = 0; i < previous.length; i++) {
  previous[i].addEventListener("click", myFunction_prev, false);
}

//=================================================================
//=======================Obstacle markers==========================

// Global variable for obstacle markers
var obstacleMarkers = [];
var isObstacleMarkingEnabled = false;

function enableObstacleMarking(enabled) {
  isObstacleMarkingEnabled = enabled;
  if (!enabled) {
    clearObstacleMarkers();
  }
}

function placeObstacleMarkerAtMousePos() {
  if (
    isObstacleMarkingEnabled &&
    linijos &&
    google.maps.geometry.poly.containsLocation(
      new google.maps.LatLng(currentMousePos),
      linijos
    )
  ) {
    var marker = new google.maps.Marker({
      position: currentMousePos,
      map: map,
    
    });
    obstacleMarkers.push(marker);
  }
}

document.addEventListener("keydown", function (e) {
  if (e.code === "Space" && isObstacleMarkingEnabled) {
    e.preventDefault(); // Prevent the default spacebar action
    placeObstacleMarkerAtMousePos();
  }
});

// document.getElementById("pazymTaip").addEventListener("click", function () {
//   enableObstacleMarking(true);
// });

// Call this function when the 'Ne' radio button is selected or when you want to disable obstacle marking
function clearObstacleMarkers() {
  obstacleMarkers.forEach(function (marker) {
    marker.setMap(null);
  });
  obstacleMarkers = [];
}

//=================================================================
//=======================STOGO TIPAI, SISTEMA======================

function hideAllSections() {
  document.getElementById("naujasProjektas").style.display = "none";
  document.getElementById("stogoPasirinktys").style.display = "none";
  document.getElementById("moduliuPasirinktys").style.display = "none";
  document.getElementById("dizainoPasirinktys").style.display = "none";
}

function showSection(sectionId) {
  hideAllSections();
  document.getElementById(sectionId).style.display = "block";
}

document.addEventListener("DOMContentLoaded", function () {
  // Initialize map
  initMap(null, null);

  // Initially hide all sections
  hideAllSections();

  hideAllModuleOptions();
  showModuleOptionsForManufacturer(
    document.getElementById("manufacturerSelect").value
  );

  document.getElementById("backFromSummary").addEventListener("click", function() {
    // hide summary if back button is clicked
    document.getElementById("suvestinesPasirinktys").style.display = "none";
    // Logic to go back from the summary
    // For example, showing the last section before summary
    showSection("dizainoPasirinktys");
    document.getElementById('map').style.display = 'block'; // Show the map again if hidden
    current_active = 4; // Adjust the progress bar if needed
    update_prograss_bar();
});

  //================================================================

  var pazymTaipButton = document.getElementById("pazymTaip");
  if (pazymTaipButton) {
    pazymTaipButton.addEventListener("click", function () {
      enableObstacleMarking(true); // Pass true to enable obstacle marking
    });
  } else {
    console.log("Element with ID 'pazymTaip' not found.");
  }

  //================================================================

  // pati pradžia kai ieinam i puslapi
  document
    .getElementById("createNewProject")
    .addEventListener("click", function () {
      document.getElementById("initialOptions").style.display = "none";
      showSection("naujasProjektas");
    });

  //document 
    //.getElementById("viewSavedProjects")
   // .addEventListener("click", function () {
  //    alert("Saved Projects functionality will be implemented soon.");
 //  });

// Button "Testi" event listeners
document.getElementById("testiNaujasProjektas").addEventListener("click", function () {
  const adresasInput = document.getElementById("adresas");
  if (adresasInput.value.trim() === "") {
    alert("Prašome įvesti adresą."); // Alert the user to enter an address
    return; // Do not proceed further
  }

  validate_address(adresasInput.value, function (result) {
    if (result) {
      reset();
      showSection("stogoPasirinktys");
      myFunction_next(); // Move inside the validation check
    }
    // Removed the else branch that was calling myFunction_next()
  });
});

// Other buttons should also check the 'adresas' input before calling 'myFunction_next()'
document.getElementById("testiStogoPasirinktys").addEventListener("click", function () {
  const adresasInput = document.getElementById("adresas");
  if (adresasInput.value.trim() !== "") {
    showSection("moduliuPasirinktys");
    myFunction_next();
  }
});

document.getElementById("testiModuliuPasirinktys").addEventListener("click", function () {
  const adresasInput = document.getElementById("adresas");
  if (adresasInput.value.trim() !== "") {
    showSection("dizainoPasirinktys");
    myFunction_next();
  }
});

  // Button "Atgal" event listeners
  document
    .getElementById("atgalStogoPasirinktys")
    .addEventListener("click", function () {
      showSection("naujasProjektas");
    });

  document
    .getElementById("atgalModuliuPasirinktys")
    .addEventListener("click", function () {
      showSection("stogoPasirinktys");
    });

  document
    .getElementById("atgalDizainoPasirinktys")
    .addEventListener("click", function () {
      showSection("moduliuPasirinktys");
    });

    document
    .getElementById("backFromSummary")
    .addEventListener("click", function () {
      showSection("dizainoPasirinktys");
    });

  // plokscias stogas pasirinktis
  document.getElementById("flatRoof").addEventListener("change", function () {
    // If "Plokščias Stogas" is selected, show only "Bituminė danga"
    if (this.checked) {
      // Hide all roof materials
      document.querySelectorAll(".roof-material").forEach(function (element) {
        element.style.display = "none";
      });
      // Show only "Bituminė danga"
      document.getElementById("bitumineDanga").style.display = "block";
    }
  });

  // vienslaitis stogas pasirinktis
  document.getElementById("pitchRoof1").addEventListener("change", function () {
    if (this.checked) {
      // si eilute paslepia viska
      document.querySelectorAll(".roof-material").forEach(function (element) {
        element.style.display = "none";
      });
      document.getElementById("cerpes").style.display = "block";
      document.getElementById("siferineDanga").style.display = "block";
      document.getElementById("lankstinisPlienas").style.display = "block";
    }
  });

  // dvislaitis stogas pasirinktis
  document.getElementById("pitchRoof2").addEventListener("change", function () {
    if (this.checked) {
      // si eilute paslepia viska
      document.querySelectorAll(".roof-material").forEach(function (element) {
        element.style.display = "none";
      });
      document.getElementById("cerpes").style.display = "block";
      document.getElementById("siferineDanga").style.display = "block";
      document.getElementById("lankstinisPlienas").style.display = "block";
    }
  });

  // moduliu pasirinktys
  document
    .getElementById("manufacturerSelect")
    .addEventListener("change", function () {
      var selectedManufacturer = this.value;
      hideAllModuleOptions();
      showModuleOptionsForManufacturer(selectedManufacturer);
    });

  function hideAllModuleOptions() {
    document
      .querySelectorAll("#moduleSelect optgroup")
      .forEach(function (optgroup) {
        optgroup.style.display = "none";
      });
  }

  function showModuleOptionsForManufacturer(manufacturer) {
    var optgroupId = manufacturer + "Options";
    var optgroup = document.getElementById(optgroupId);
    if (optgroup) {
      optgroup.style.display = "block";
    }
  }

  // sistemos pasirinktis
  document.getElementById("flatRoof").addEventListener("change", function () {
    if (this.checked) {
      // si eilute paslepia viska
      document.querySelectorAll(".system-material").forEach(function (element) {
        element.style.display = "none";
      });
      document.getElementById("domeExpress").style.display = "block";
      document.getElementById("dome15").style.display = "block";
      document.getElementById("domeClassic").style.display = "block";
      document.getElementById("singleBituminas").style.display = "block";
    }
  });

  document.getElementById("pitchRoof1").addEventListener("change", function () {
    if (this.checked) {
      // si eilute paslepia viska
      document.querySelectorAll(".system-material").forEach(function (element) {
        element.style.display = "none";
      });
      document.getElementById("singleCerpes").style.display = "block";
      document.getElementById("singleSiules").style.display = "block";
      document.getElementById("speedPlienas").style.display = "block";
    }
  });

  document.getElementById("pitchRoof2").addEventListener("change", function () {
    if (this.checked) {
      // si eilute paslepia viska
      document.querySelectorAll(".system-material").forEach(function (element) {
        element.style.display = "none";
      });
      document.getElementById("speedPlienas").style.display = "block";
      document.getElementById("solidCerpes").style.display = "block";
      document.getElementById("solidSiules").style.display = "block";
      document.getElementById("SolidPlienas").style.display = "block";
    }
  });

  //=================================================================
  //=================PANELIU ILGIS PLOTIS============================

  function get_paneliu_ilgis_plotis() {
    return {
      // trina
      "Vertex S 400W DE09C.07": { width: 102, length: 176 },
      "Residential 365W DE06X.05": { width: 100, length: 168 },
      "Vertex S 395W DE09.05": { width: 100, length: 176 },
      "Vertex S+ 435W Bifacial NE09RC.05": { width: 105, length: 176 },
      "Vertex N 610W+ Bifacial NEG19RC.20": { width: 105, length: 192 },
  
      // Jinko
      "Tiger Neo 630W 78HC": { width: 105, length: 212 },
      "Tiger Neo 625W 78HC-BDV": { width: 105, length: 212 },
      "Tiger Neo 480W 60HC": { width: 105, length: 176 },
      "Cheetah 410W HC 72M": { width: 100, length: 176 },
      "Cheetah 345W HC 60M": { width: 100, length: 168 },
  
      // Ja
      "JAM72D42 LB 630W": { width: 105, length: 212 },
      "JAM54D40 LB 455W": { width: 105, length: 176 },
      "JAM54D40 LB 455W": { width: 105, length: 176 },
      "JAM54S30 MR 415W": { width: 105, length: 176 },
      "JAM60S20 MR 365W": { width: 105, length: 168 },
    };
  }
  const solarPanelDimensions = get_paneliu_ilgis_plotis();

  // Add an event listener to the solar panel dropdown
  document
    .getElementById("moduleSelect")
    .addEventListener("change", function () {
      console.log("Dropdown changed. Selected model: ", this.value); // Debugging line
      const selectedModel = this.value;
      const dimensions = solarPanelDimensions[selectedModel];

      if (dimensions) {
        console.log("Found dimensions: ", dimensions); // Debugging line
        document.getElementById(
          "moduliaiPlotis"
        ).value = `  ${dimensions.width}cm`;
        document.getElementById(
          "moduliaiIlgis"
        ).value = `  ${dimensions.length}cm`;
      } else {
        console.log("No dimensions found for model: ", selectedModel); // Debugging line
      }
    });

  //=================================================================
  //============================SUMARRY==============================

// funkcija kuri grazina pasirinktas stogo medziagas
function getSelectedRoofOptions() {
  const roofOptionCheckboxes = document.querySelectorAll('#stogoPasirinktys .roof-material input[type="checkbox"]:checked');
  let selectedOptions = [];
  roofOptionCheckboxes.forEach(checkbox => {
    const label = checkbox.nextElementSibling.innerText;
    selectedOptions.push(label);
  });
  return selectedOptions;
}
// funkcija kuri grazina pasirinktas stogo formas (Kvadratas, poligonas)
function getSelectedRoofForm() {
  const roofFormCheckboxes = document.querySelectorAll('#stogoForma .roof-form input[type="checkbox"]:checked');
  let selectedForm = [];
  roofFormCheckboxes.forEach(checkbox => {
    const label = checkbox.nextElementSibling.innerText;
    selectedForm.push(label);
  });
  return selectedForm;
}
// funkcija kuri grazina pasirinktas stogo nuolydi
function getSelectedRoofPitch() {
  const roofPitchCheckboxes = document.querySelectorAll('#stogoNuolydis .roofPitch input[type="checkbox"]:checked');
  let selectedPitch = [];
  roofPitchCheckboxes.forEach(checkbox => {
    const label = checkbox.nextElementSibling.innerText;
    selectedPitch.push(label);
  });
  return selectedPitch;
}


// funkcija kuri grazina pasirinkta moduliu gamintoja
function getSelectedSolarPanelManufacturer() {
  const manufacturerSelect = document.getElementById('manufacturerSelect');
  return manufacturerSelect.options[manufacturerSelect.selectedIndex].text;
}
// funkcija kuri grazina pasirinkta moduliu tipa
function getSelectedSolarPanelType() {
  const moduleSelect = document.getElementById('moduleSelect');
  return moduleSelect.options[moduleSelect.selectedIndex].text;
}
// funkcija kuri grazina pasirinkta montavimo sistema
function getSelectedMountingSystem() {
  const systemCheckboxes = document.querySelectorAll('#dizainoPasirinktys .system-material input[type="checkbox"]:checked');
  let selectedSystems = [];
  systemCheckboxes.forEach(checkbox => {
    const label = checkbox.nextElementSibling.innerText.trim();
    selectedSystems.push(label);
  });
  return selectedSystems.join(', '); // Joining the array elements into a single string
}

function getSelectedSolarMountingStyle() {
  const mountingStyleCheckboxes = document.querySelectorAll('#dizainoPasirinktys .mounting-style input[type="checkbox"]:checked');
  let selectedMountingStyles = [];
  mountingStyleCheckboxes.forEach(checkbox => {
    const label = checkbox.nextElementSibling.innerText;
    selectedMountingStyles.push(label.trim());
  });
  return selectedMountingStyles.join(', ');
}

const panelImages = {
  // trina
  'Vertex S 400W DE09C.07': 'foto/Trina/Vertex S 400W DE09C.07.png',
  'Residential 365W DE06X.05' : 'foto/Trina/Residential 365W DE06X.05.png',
  'Vertex S 395W DE09.05' : 'foto/Trina/Vertex S 395W DE09.05.png',
  'Vertex S+ 435W Bifacial NE09RC.05' : 'foto/Trina/Vertex S+ 435W Bifacial NE09RC.05.png',
  'Vertex N 610W+ Bifacial NEG19RC.20' : 'foto/Trina/Vertex N 610W+ Bifacial NEG19RC.20.png',

  // Jinko
  'Tiger Neo 630W 78HC': 'foto/jinko/Tiger Neo 630W 78HC.webp',
  'Tiger Neo 625W 78HC-BDV': 'foto/jinko/Tiger Neo 625W 78HC-BDV.jpg',
  'Tiger Neo 480W 60HC' : 'foto/jinko/Tiger Neo 480W 60HC.webp',
  'Cheetah 410W HC 72M' : 'foto/jinko/Cheetah 410W HC 72M.webp',
  'Cheetah 345W HC 60M' : 'foto/jinko/Cheetah 345W HC 60M.webp',

  // Ja
  'JAM72D42 LB 630W' : 'foto/Ja/JAM72D42 LB 630W.webp',
  'JAM54D40 LB 455W' : 'foto/Ja/JAM54D40 LB 455W.webp',
  'JAM54D40 LB 455W' : 'foto/Ja/JAM54D40 LB 455W.webp',
  'JAM54S30 MR 415W' : 'foto/Ja/JAM54S30 MR 415W.webp',
  'JAM60S20 MR 365W' : 'foto/Ja/JAM60S20 MR 365W.webp'
};

const systemImages = {

// flat
'D-Dome 6 Xpress' : 'foto/system/D-Dome 6 Xpress.jpg',
'D-Dome 6.15': 'foto/system/D-Dome 6.15.jpg',
'D-Dome 6 Classic' : 'foto/system/D-Dome 6 Classic.jpg',
'SingleRail Bituminas' : 'foto/system/SingleRail Bituminas.',

//pitch
'SingleRail 4.30 čerpės' : 'foto/system/SingleRail 4.30 c.jpg',
'SingleRail 4.30 siūlės danga' : 'foto/system/SingleRail 4.30 siūlės.jpg',
'SpeedRail 4.30 plienas' : 'foto/system/SpeedRail 4.30 plienas.jpg',
'SolidRail 4.30R čerpės' : 'foto/system/SolidRail 4.30R čerpės.jpg' ,
'SolidRail 4.30R siulės danga' : 'foto/system/SolidRail 4.30R siulės.jpg',
'SolidRail 4.30R plienas' : 'foto/system/SolidRail 4.30R plienas.jpg'};


// funkcija kuri generuoja summary
function generateSummary() {
  const adresas = document.getElementById('adresas').value;
  const projektoPavadinimas = document.getElementById('projektoPavadinimas').value;
  const klientoVardas = document.getElementById('klientoVardas').value;
  const telefonoNr = document.getElementById('telefonoNr').value;
  const selectedRoofOptions = getSelectedRoofOptions().join(', ');
  const selectedRoofForm = getSelectedRoofForm().join(', ');
  const selectedRoofPitch = getSelectedRoofPitch().join(', ');
  const isRoofPitchGreaterThan25 = document.getElementById('stogoNuolydis25').checked;
  const roofPitchRisk = isRoofPitchGreaterThan25 ? `<span class="risk-factor">!Rizikos identifikavimas! Stogo nuolydis daugiau 25°. Turėtu būti pasirūpinta specialiomis apsaugos priemonėmis</span>` : '';
  const pastatoAukstis = document.getElementById('pastatoAukstis').value;
  const solarPanelManufacturer = getSelectedSolarPanelManufacturer();
  const solarPanelType = getSelectedSolarPanelType();
  const solarPanelImage = panelImages[solarPanelType];
  const selectedMountingSystem = getSelectedMountingSystem();
  const selectedSolarMountingStyle = getSelectedSolarMountingStyle();

  //================Static map URL (google maps foto suvestinei)============

  let pathCoordinates = "";
  for (let i = 0; i < koordinaciu_kvadratas.length; i++) {
    if (i > 0) {
      pathCoordinates += "|";
    }
    pathCoordinates += koordinaciu_kvadratas[i].lat + "," + koordinaciu_kvadratas[i].lng;
  }
  
  let markersParameters = "";
  for (let i = 0; i < markeriai.length; i++) {
    markersParameters += `&markers=color:red%7C${markeriai[i].position.lat()},${markeriai[i].position.lng()}`;
  }

  const staticMapUrl = `https://maps.googleapis.com/maps/api/staticmap?size=900x600&maptype=roadmap${markersParameters}&path=color:0xff0000ff|weight:5|${pathCoordinates}&key=AIzaSyDKJmOVKARKbWydywPqNkAuNxCzA7JEjzg`;
  //=========================================================================

  //=============================risk factor=================================

  let riskFactors = [];
  if (isRoofPitchGreaterThan25) {
    riskFactors.push("Risk Factor: > 25°");
  }
  if (parseInt(pastatoAukstis) > 8) {
    riskFactors.push("Risk Factor: Building height > 8m");
  }

  const riskFactorString = riskFactors.join(", ");
//=========================================================================
//=========================================================================
let mountingSystemImagesHTML = '';
selectedMountingSystem.split(', ').forEach(system => {
  const imageUrl = systemImages[system.trim()];
  if (imageUrl) {
    mountingSystemImagesHTML += `<img src="${imageUrl}" alt="${system}" style="width:500px;height:auto;">`;
  }
});
//=========================================================================


  // paslepia google maps kai atidaro summary
  document.getElementById('map').style.display = 'none';

  showSection('suvestinesPasirinktys');

  const newSummaryContent = document.createElement('div');
  
  newSummaryContent.innerHTML = `
      <img src="foto/solar-gettyimages-525206743.webp" style="width:500px;height:auto;">
      <h2 style="text-align: center; font-size: 24px;">Projektas</h2>
      <p><strong>Adresas:</strong> ${adresas}</p>
      <p><strong>Projekto Pavadinimas:</strong> ${projektoPavadinimas}</p>
      <p><strong>Kliento Vardas:</strong> ${klientoVardas}</p>
      <p><strong>Telefono Nr.:</strong> ${telefonoNr}</p>
      <br>
      <h2 style="text-align: center; font-size: 24px;">Informacija apie stoga</h2>
      <p><strong>Stogo Pasirinktys:</strong> ${selectedRoofOptions}</p>
      <p><strong>Stogo Forma:</strong> ${selectedRoofForm}</p>
      <br>
      <p><strong>Moduliu Gamintojas:</strong> ${solarPanelManufacturer} <strong>Paneliu tipas:</strong> ${solarPanelType}</p>
      <img src="${solarPanelImage}" alt="${solarPanelType}" style="width:500px;height:auto;">
      <p><strong>Montavimo Sistema:</strong> ${selectedMountingSystem}</p>
      ${mountingSystemImagesHTML}
      <p><strong>Montavimo Stilius:</strong> ${selectedSolarMountingStyle}</p>
      <br>
      <p><strong>Stogo Nuolydis:</strong> ${selectedRoofPitch} ${isRoofPitchGreaterThan25 ? '<span class="risk-factor">!Rizikos identifikavimas! Stogo nuolydis daugiau nei 25°. Turėtu būti pasirūpinta specialiomis apsaugos priemonėmis</span>' : ''}</p>
      <p><strong>Pastato Aukstis:</strong> ${pastatoAukstis} ${parseInt(pastatoAukstis) > 8 ? '<span class="risk-factor">!Rizikos identifikavimas! Pastato aukštis daugiau nei 8 metrai. Turėtu būti pasirūpinta specialiomis apsaugos priemonėmis</span>' : ''}</p>
      <br>
      <br>

  `;

  const summaryMapImage = document.createElement('img');
  summaryMapImage.src = staticMapUrl;
  summaryMapImage.alt = 'Static Map';
  summaryMapImage.style.width = '500px';
  summaryMapImage.style.height = 'auto';

  newSummaryContent.appendChild(summaryMapImage);

  // Append the image to your summary content
  const summaryContainer = document.getElementById('summaryContent');

  summaryContainer.innerHTML = ''; // Clear any existing content
  summaryContainer.appendChild(newSummaryContent);

  showSection('suvestinesPasirinktys');
  
  current_active = 5; // Assuming summary is step 5
    update_prograss_bar();
}

// Modify your event listener for the final step
document.getElementById('testiDizainoPasirinktys').addEventListener('click', function () {
  generateSummary();
});
});