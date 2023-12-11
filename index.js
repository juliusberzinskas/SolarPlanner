var map = null; // globalus dinaminis zemelapis
async function initMap() {
  //pagrindine funkcija kuri tiesiog sukuria pati zemelapi i musu html'o diva

  const myLatlng = { lat: 54.687157, lng: 25.279652 }; //klasem paduodam position tokius
  //issicallinam reikalinga biblioteka
  const { AdvancedMarkerElement } = await google.maps.importLibrary("marker");

  map = new google.maps.Map(document.getElementById("map"), {
    //sukuriam nauja zemelapio objekta, pirmas parametras yra html containeris kuriame ir bus
    //pats zemelapis.
    zoom: 15, //mazdaug kiek prisitraukes prie musu zemelapio centro
    center: myLatlng, //galima centra arba sitaip pasiduot kaip maza objektuka arba tiesiog atskirai lat: x, lat: y
    mapTypeId: "satellite",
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

  geocoder.geocode({ address: address }, function (results, status) {
    if (status == google.maps.GeocoderStatus.OK) {
      input.style.borderColor = "#ddd";
      var latitude = results[0].geometry.location.lat(); // Gaunamos koordinates
      var longitude = results[0].geometry.location.lng(); // Gaunamos koordinates
      const myLatlng = { lat: latitude, lng: longitude };

      map = new google.maps.Map(document.getElementById("map"), {
        zoom: 17, //mazdaug kiek prisitraukes prie musu zemelapio centro
        center: myLatlng, //galima centra arba sitaip pasiduot kaip maza objektuka arba tiesiog atskirai lat: x, lat: y
      });
      new google.maps.Marker({
        //sukuria pati objekta - markeri
        position: myLatlng,
        map,
      });
    } else {
      console.log("Netinkamas adresas");
      input.style.borderColor = "RED"; // Nuspalvina raudonai jei adresas yra netinkamas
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
  initMap();

  // Initially hide all sections
  hideAllSections();

  hideAllModuleOptions();
  showModuleOptionsForManufacturer(
    document.getElementById("manufacturerSelect").value
  );

  // pati pradžia kai ieinam i puslapi
  document
    .getElementById("createNewProject")
    .addEventListener("click", function () {
      document.getElementById("initialOptions").style.display = "none";
      showSection("naujasProjektas");
    });

  document
    .getElementById("viewSavedProjects")
    .addEventListener("click", function () {
      alert("Saved Projects functionality will be implemented soon.");
    });

  // Button "Testi" event listeners
  document
    .getElementById("testiNaujasProjektas")
    .addEventListener("click", function () {
      showSection("stogoPasirinktys");
    });

  document
    .getElementById("testiStogoPasirinktys")
    .addEventListener("click", function () {
      showSection("moduliuPasirinktys");
    });

  document
    .getElementById("testiModuliuPasirinktys")
    .addEventListener("click", function () {
      showSection("dizainoPasirinktys");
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

  // plokscias stogas pasirinktis
  document.getElementById("flatRoof").addEventListener("change", function () {
    // If 'Plokščias Stogas' is selected, show only 'Bituminė danga'
    if (this.checked) {
      // Hide all roof materials
      document.querySelectorAll(".roof-material").forEach(function (element) {
        element.style.display = "none";
      });
      // Show only 'Bituminė danga'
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
  // Initially hide all sections except the first
  hideAllSections();
  showSection("naujasProjektas");
});
