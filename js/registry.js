// Every file in algorithms/ calls registerAlgorithm({...}) once.
window.ALGOS = [];

function registerAlgorithm(algo) {
  window.ALGOS.push(algo);
}
