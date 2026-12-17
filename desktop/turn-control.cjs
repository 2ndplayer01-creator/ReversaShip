// One instance per dispatch. A late confirmation must never stop a newer turn.
class TurnControl {
  constructor(sequence) {
    this.sequence = sequence;
  }

  check() {
    if (this.stopping) throw Object.assign(Error('Interrompido antes do envio ao Codex.'),{code:'BEFORE_DISPATCH'});
  }

  attach(interrupt) {
    this.interrupt = interrupt;
  }

  request(sequence) {
    if (sequence !== this.sequence) throw Error('Este turno já terminou. Confira o trabalho atual.');
    if (!this.stopping) {
      this.stopping = Promise.resolve().then(()=>this.interrupt?.()).catch(error=>{
        this.stopping = null;
        throw error;
      });
    }
    return this.stopping;
  }
}
module.exports = { TurnControl };
