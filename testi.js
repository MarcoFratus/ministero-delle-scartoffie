// Testi del gioco
const NAMES = ['Ministero delle Scartoffie','Ministero per la Semplificazione','Ministero per la Semplificazione della Semplificazione','Agenzia Unica (sede 1 di 214)','Ministero dei Rinvii e delle Proroghe','Autorità Garante delle Autorità','Dipartimento per l’Abolizione dei Dipartimenti','Ministero delle Scartoffie Digitali (da stampare)'];
const NEWS = ['Il modulo per richiedere il modulo è esaurito: compilare il modulo di esaurimento.','Sciopero degli uffici rinviato per mancanza dell’apposito timbro.','Cittadino trova lo sportello aperto: indaga la commissione.','Il sito funziona regolarmente dalle 9:00 alle 9:04.','Smarrita la pratica sullo smarrimento delle pratiche.','La marca da bollo ora richiede una marca da bollo.','Tempi d’attesa dimezzati: si aspetta in due.','Approvata la penna. Ora si attende il tappo.','Il numero 47 è stato servito. Era in coda dal 1987.','Nuova password obbligatoria: 40 caratteri, di cui uno in triplice copia.','Lo stagista ha chiesto un contratto. Avviata la procedura di stupore.'];
const CIRC = [
['Il certificato di esistenza in vita','Un cittadino dichiara di essere vivo, ma non ha documenti che lo provino.',['Chiedi una prova in triplice copia','m'],['Fallo tornare domani','q']],
['La stampante è inceppata','È la stampante che stampa i cartelli "stampante inceppata".',['Percuotila con decisione','b'],['Compila la segnalazione a mano','m']],
['Ispezione a sorpresa','L’ispettore arriva alle 10:00. La sorpresa è stata annunciata con tre raccomandate.',['Fingi grande attività','b'],['Nomina l’ispettore','c']],
['Ponte festivo','Giovedì è festa, martedì è quasi festa.',['Chiudi e fai accumulare la coda','q'],['Lavora lo stesso, tra lo stupore','b']],
['Manca una firma','La firma deve metterla chi è andato in pensione nel 2004.',['Convoca una nomina ad hoc','c'],['Apri dodici nuove pratiche','m']],
['Aggiornamento del sistema','Il nuovo programma è identico al vecchio, ma ora serve il fax.',['Compra un fax','b'],['Torna alla carta','m']],
['Corso sulla brevità','Durata prevista: undici giornate, più il riepilogo.',['Iscrivi tutti','c'],['Manda lo stagista','b']],
['La sedia contesa','Due uffici rivendicano la stessa sedia. Nessuno dei due si siede.',['Istituisci un tavolo sulla sedia','m'],['Tieni la sedia per la coda','q']],
['Cambio degli orari','Lo sportello apre un’ora prima e chiude due ore prima.',['Affiggi l’avviso all’interno','q'],['Affiggilo e lavora di nascosto','b']],
['Il protocollo ha finito i numeri','Il registro arrivava a 99.999. Nessuno ci aveva mai creduto.',['Ricomincia da uno','m'],['Usa le lettere greche','b']],
['Delegazione straniera','Vogliono studiare il nostro metodo. Chiedono quale sia.',['Mostra la fotocopiatrice','b'],['Assumi l’interprete','c']],
['Allarme antincendio','È una prova. Il modulo per evacuare è al terzo piano.',['Evacua in ordine alfabetico','q'],['Resta e protocolla il fumo','m']],
['Riunione sulle riunioni','All’ordine del giorno: decidere l’ordine del giorno.',['Verbalizza tutto','m'],['Nomina un moderatore','c']],
['Il distributore è guasto','Senza caffè la produttività cala dello 0,1%.',['Ripara il distributore a spese tue','b'],['Apri un’indagine interna','m']],
['Trasferimento d’archivio','I faldoni vanno spostati nella stanza dove si trovano già.',['Spostali due volte','m'],['Chiama i cittadini ad aiutare','q']],
['Premio di efficienza','Il ministero ha vinto un premio. Va ritirato entro ieri.',['Ritiralo con delega','c'],['Fai ricorso','m']],
['Finestra o condizionatore','L’ufficio è diviso in due fazioni. Una ha il telecomando.',['Alza la temperatura','b'],['Apri la finestra e la porta','q']],
['La penna con la catenella','Qualcuno ha rubato la catenella e lasciato la penna.',['Interroga i presenti','q'],['Nomina un custode della penna','c']],
['Lingua ufficiale','Un cittadino ha capito una circolare. Si teme una falla.',['Riscrivila più lunga','m'],['Festeggia con moderazione','b']],
['Lunedì','È lunedì. Non esiste una procedura.',['Finché dura, timbra','b'],['Rimanda a martedì','q']]];
const RT = {m:'moduli per 90 secondi di lavoro',q:'cittadini per 2 minuti di arrivi',b:'moduli ×3 per 30 secondi',c:'una nomina'};
const PRAT = [
['Certificato di residenza','una bolletta intestata a te','la prova che la bolletta sia tua','un testimone che ti abbia visto a casa','la residenza del testimone','una foto della casa, formato tessera','il consenso della casa'],
['Rinnovo della carta d’identità','una foto recente','la prova che la foto sia recente','la vecchia carta, non scaduta','una marca da bollo da 0,52 €','un documento d’identità valido','la dichiarazione di essere te stesso'],
['Permesso per un gazebo','la planimetria del prato','il parere del prato','il nulla osta dell’ombra','la firma dei confinanti','il collaudo del vento','l’autorizzazione a chiedere l’autorizzazione'],
['Rimborso di 3,20 €','lo scontrino originale','la copia dello scontrino originale','l’originale della copia','il codice del conto, in lettere','una tassa di 16 € sul rimborso','la rinuncia al rimborso'],
['Cambio di medico','il parere del vecchio medico','il parere del nuovo sul vecchio','un’impegnativa per l’impegnativa','un certificato di buona salute','un certificato di cattiva salute','un secondo parere sui pareri'],
['Reclamo per i troppi moduli','il modulo di reclamo','il modulo per avere il modulo','l’elenco dei moduli, su modulo','la prova che siano troppi','la prova che siano moduli','il ritiro del reclamo, su modulo'],
['Passaporto per il gatto','la foto del gatto che non sorride','la firma del gatto','il codice fiscale del gatto','il consenso dell’altro gatto','la prova che il gatto voglia partire','una dichiarazione di non essere un cane'],
['Iscrizione all’asilo','il certificato di nascita','la prova che sia nato','il voto di laurea previsto','una lettera motivazionale del bambino','due referenze di altri bambini','il modulo per l’anno scorso'],
['Allaccio dell’acqua','una bolletta dell’acqua','un campione dell’acqua che manca','il parere del rubinetto','la mappa dei tubi, a memoria','un bicchiere conforme','l’autorizzazione a bere'],
['Cambio di cognome','il vecchio cognome, in originale','la rinuncia firmata col nuovo','la firma col vecchio della firma col nuovo','il parere del citofono','due testimoni con cognomi diversi','la prova di chiamarsi ancora'],
['Licenza di pesca','la descrizione del pesce','il permesso del lago','la profondità, in marca da bollo','un verme in regola','la liberatoria del verme','la restituzione del lago'],
['Bonus bicicletta','la fattura della bicicletta','la foto di entrambe le ruote','la prova che le ruote girino','il certificato di equilibrio','il tragitto, firmato dal tragitto','la bicicletta, in busta chiusa'],
['Apertura di un bar','la planimetria del bancone','il parere del vicino che dorme','il collaudo del cappuccino','l’orario di chiusura dell’apertura','la licenza per dire "bar"','un cliente di prova'],
['Pensione anticipata','l’estratto dei contributi','i contributi dell’estratto','la prova di essere stanchi','un collega che confermi','il conteggio, rifatto da capo','la data di fine, da definire'],
['Smarrimento di documenti','il documento smarrito','la descrizione del luogo ignoto','la denuncia, se non smarrita','un documento per ritirare il documento','la promessa di non perderlo','la ricevuta, da conservare per sempre'],
['Certificato di silenzio','una richiesta a voce','la trascrizione del silenzio','il rumore di confronto','un testimone sordo o distratto','la firma, senza grattare','la conferma telefonica']];
const SPOT = [['Timbro Forse','Il primo timbro che non prende posizione. Ideale per chi deve rispondere entro ieri.'],['Coda Comfort','La sedia pieghevole per lunghe attese. Il modulo per aprirla è venduto a parte.'],['Fax Eterno 3000','Invia, riceve, si inceppa. Tutto in un solo apparecchio.'],['Acqua Protocollata','Ogni bottiglia ha il suo numero. Nessuno sa perché.']];
