export class plotas {
  constructor(plotas) {
    this.plotas = plotas;
    this.ploto_eilute = String("Plotas: ~" + this.plotas + " m2");
  }
}

export class extra_Listener {
  constructor(Listener) {
    this.Listener = Listener;
    this.active = false;
  }
}

export class kliutis {
  constructor() {
    this.kliutis_id;
    this.koordinaciu_kvadratas_kliutis = [];
    this.markeriai_kliutis = [];
    this.linijos_kliutis;
    this.area_kliutis = new plotas();

    this.done = false;
  }

  set_done() {
    this.done = true;
    return new kliutis();
  }

  reset() {
    this.koordinaciu_kvadratas_kliutis = [];
    this.markeriai_kliutis = [];
    this.linijos_kliutis = null;
    this.area_kliutis = new plotas();
    this.done = false;
  }
}

export class susidurimas {
  constructor(susidurimo_linija) {
    this.susidurimo_linija = susidurimo_linija;
    this.area;

  }

}
