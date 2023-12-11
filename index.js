var map = null;// globalus dinaminis zemelapis

var koordinaciu_kvadratas = [];
var linijos;
let infoWindow;
var markeriai = [];

//REDAGUOTI NORINT PADIDINT AR SUMAZINTI MARKERIU LIMITA
const Markeriu_limitas = 4;

async function initMap(koordinates, zoom_level) {
  //pagrindine funkcija kuri tiesiog sukuria pati zemelapi i musu html"o diva
  //initMap() funkcija kvieciama kiekviena karta norint atnaujint zemelapi, perduodamos koordinates ir zoom lygis

  if (koordinates == null || zoom_level == null) {
    //pirmas zemelapio inicializavimas, default
    koordinates = { lat: 55.302, lng: 23.907 };//klasem paduodam position tokius
    zoom_level = 6;
  }
  //issicallinam reikalinga biblioteka
  const { AdvancedMarkerElement } = await google.maps.importLibrary("marker");

  map = new google.maps.Map(document.getElementById("map"), {
    //sukuriam nauja zemelapio objekta, pirmas parametras yra html containeris kuriame ir bus
    //pats zemelapis.
    zoom: zoom_level, //mazdaug kiek prisitraukes prie musu zemelapio centro
    center: koordinates, //galima centra arba sitaip pasiduot kaip maza objektuka arba tiesiog atskirai lat: x, lat: y
    mapTypeId: google.maps.MapTypeId.SATELLITE,
  });

  //NEREIKALINGA
  // let infoWindow = new google.maps.InfoWindow({
  //   content: "Paspauskite ", //sukurrtas info laukelis
  //   position: koordinates,
  // });

  // infoWindow.open(map); //info laukelio inicializavimas

  map.addListener("click", (mapsMouseEvent) => {
    //funkcija, kuri ivyksta paspaudus ant zemelapio
    // infoWindow.close(); //uzsidaro langelis

    if (koordinaciu_kvadratas.length > Markeriu_limitas - 1) {
      window.alert("Per daug"); //pasiekus "Markeriu_limitas" limita, nebeleidzia deti daugiau markeriu
      console.log("nededu markerio"); //debug
    } else {
      console.log("dedu markeri"); //debug
      const marker = new google.maps.Marker({
        //paspaudus sukuriamas markeris, kuri galima judinti
        Draggable: true,
        position: mapsMouseEvent.latLng,
        map,
      });

      //pajudinus markeri atnaujinamas zemelapis
      marker.addListener("dragend", (event) => {
        atnaujinti_linijas();
      });

      markeriai.push(marker);
      atnaujinti_linijas();
    }
  });
}

function reset() {
  //nunulinamos reiksmes
  koordinaciu_kvadratas = [];
  linijos = null;
  infoWindow = null;
  markeriai = [];
}

function atnaujinti_linijas() {
  koordinaciu_kvadratas = []; //isvalomos senos koordinates

  if (linijos != null) {
    linijos.setMap(null); //panaikinamos senos linijos
  }

  for (var i = 0; i < markeriai.length; i++) {
    //gaunamos markerio koordinates ir jos idedamos i "koordinaciu_kvadratas" masyva
    const myLatlng = { lat: markeriai[i].position.lat(), lng: markeriai[i].position.lng() };
    koordinaciu_kvadratas.push(myLatlng);
  }

  //nupiesiama juosta jeigu koordinaciu yra 2 arba daugiau
  //uzpildomas plotas tarp liniju jei koordinaciu yra 3 arba daugiau
  if (koordinaciu_kvadratas.length > 1) {
    linijos = new google.maps.Polygon({ //nupiesiama forma
      path: koordinaciu_kvadratas,
      strokeColor: "#FF0000",
      strokeOpacity: 0.8,
      strokeWeight: 3,
      fillColor: "green",
      fillOpacity: 0.35,
    });
    linijos.setMap(map); // forma nupiesiama ant zemelapio

    if (koordinaciu_kvadratas.length > 2) {
      //apskaiciuojamas apytikslis formos plotas jei yra 3 linijos arba daugiau
      var area = String("Plotas: ~" + Math.round(google.maps.geometry.spherical.computeArea(linijos.getPath())) + " m2");

      var bounds = new google.maps.LatLngBounds()
      koordinaciu_kvadratas.forEach((e) => bounds.extend(e)); //apskaiciuojamas formos centras

      if (infoWindow != null)
        infoWindow.close(); //jei yra, panaikinamas senas info langas
      infoWindow = new google.maps.InfoWindow({ //sukuriamas info langas formos centre ir parasomas formos plotas
        content: area,
        position: bounds.getCenter(),
      });

      infoWindow.open(map);
      console.log(area);// debug
    }
  }
}

//================================================================
//==========================update google map=====================
const input = document.querySelector("input");

input.addEventListener("keydown", function (e) {
  if (e.code === "Enter") {
    //paspaudus enter iskviecia f-ja kad prizoomintu
    validate(e);
  }
});

function validate(e) {
  //f-ja kuri prizoomina
  var geocoder = new google.maps.Geocoder();
  var address = e.target.value;

  geocoder.geocode({ "address": address }, function (results, status) {

    if (status == google.maps.GeocoderStatus.OK) {
      input.style.borderColor = "#ddd";
      var latitude = results[0].geometry.location.lat(); // Gaunamos koordinates
      var longitude = results[0].geometry.location.lng(); // Gaunamos koordinates
      const myLatlng = { lat: latitude, lng: longitude };

      reset(); //perkraunamas zemelapis
      initMap(myLatlng, 18);
    } else {
      console.log("Netinkamas adresas"); //debug
      input.style.borderColor = "RED";  // Nuspalvina raudonai jei adresas yra netinkamas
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
  if (current_active != 4) {
    //PAKEISTI I "circle.length" KAI BUS SUVESTINES LAPAS!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!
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

for (var i = 0; i < next.length; i++) {
  next[i].addEventListener("click", myFunction_next, false);
}

for (var i = 0; i < previous.length; i++) {
  previous[i].addEventListener("click", myFunction_prev, false);
}
//=================================================================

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
  showModuleOptionsForManufacturer(document.getElementById("manufacturerSelect").value);

  // pati pradžia kai ieinam i puslapi
  document.getElementById("createNewProject").addEventListener("click", function () {
    document.getElementById("initialOptions").style.display = "none";
    showSection("naujasProjektas");
  });

  document.getElementById("viewSavedProjects").addEventListener("click", function () {
    alert("Saved Projects functionality will be implemented soon.");
  });

  // Button "Testi" event listeners
  document.getElementById("testiNaujasProjektas").addEventListener("click", function () {
    showSection("stogoPasirinktys");
  });

  document.getElementById("testiStogoPasirinktys").addEventListener("click", function () {
    showSection("moduliuPasirinktys");
  });

  document.getElementById("testiModuliuPasirinktys").addEventListener("click", function () {
    showSection("dizainoPasirinktys");
  });

  // Button "Atgal" event listeners
  document.getElementById("atgalStogoPasirinktys").addEventListener("click", function () {
    showSection("naujasProjektas");
  });

  document.getElementById("atgalModuliuPasirinktys").addEventListener("click", function () {
    showSection("stogoPasirinktys");
  });

  document.getElementById("atgalDizainoPasirinktys").addEventListener("click", function () {
    showSection("moduliuPasirinktys");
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
  document.getElementById("manufacturerSelect").addEventListener("change", function () {
    var selectedManufacturer = this.value;
    hideAllModuleOptions();
    showModuleOptionsForManufacturer(selectedManufacturer);
  });

  function hideAllModuleOptions() {
    document.querySelectorAll("#moduleSelect optgroup").forEach(function (optgroup) {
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
  // Initially hide all sections except the first
  hideAllSections();
  showSection("naujasProjektas");
});
