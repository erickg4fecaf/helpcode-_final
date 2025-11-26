// Sistema de triagem automática de prioridade baseado em palavras-chave
export function triagePriority(text) {
  const textLower = text.toLowerCase();
  
  const criticalKeywords = ['suicídio', 'suicidio', 'matar', 'morrer', 'sangue', 'infarto', 'parada cardíaca', 'inconsciente', 'overdose', 'violência', 'arma', 'tiro', 'facada', 'estupro'];
  const highKeywords = ['urgente', 'emergência', 'emergencia', 'grave', 'perigo', 'agressão', 'ameaça', 'dor forte', 'acidente', 'queda', 'fratura', 'febre alta'];
  const mediumKeywords = ['ajuda', 'preciso', 'não consigo', 'ansiedade', 'depressão', 'medo', 'sozinho'];

  for (const keyword of criticalKeywords) {
    if (textLower.includes(keyword)) return { urgency: 'critical', reason: `Palavra-chave crítica: "${keyword}"`, keyword };
  }
  for (const keyword of highKeywords) {
    if (textLower.includes(keyword)) return { urgency: 'high', reason: `Palavra-chave alta: "${keyword}"`, keyword };
  }
  for (const keyword of mediumKeywords) {
    if (textLower.includes(keyword)) return { urgency: 'medium', reason: `Palavra-chave média: "${keyword}"`, keyword };
  }

  return { urgency: 'low', reason: null, keyword: null };
}