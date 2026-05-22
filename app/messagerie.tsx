import { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
  TextInput,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import store, { Conversation, Startup } from '../constants/store';
import { translations } from '../constants/translations';

const BLEU = '#1a3c6e';
const BLEU_CLAIR = '#2563eb';

export default function Messagerie() {
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [recherche, setRecherche] = useState('');
  const [activeConvId, setActiveConvId] = useState<string | null>(null);
  const [messageSaisi, setMessageSaisi] = useState('');
  const [isAiThinking, setIsAiThinking] = useState(false);
  const scrollViewRef = useRef<ScrollView>(null);
  const router = useRouter();

  // États pour la Traduction
  const [lang, setLang] = useState(store.getLanguage());

  // Synchronisation avec le store
  useEffect(() => {
    const charger = () => {
      setConversations(store.getConversations());
      setLang(store.getLanguage());
    };
    charger();
    return store.subscribe(charger);
  }, []);

  // Faire défiler vers le bas lors de l'ouverture ou de la réception d'un message
  useEffect(() => {
    if (activeConvId && scrollViewRef.current) {
      setTimeout(() => {
        scrollViewRef.current?.scrollToEnd({ animated: true });
      }, 100);
    }
  }, [activeConvId, conversations, isAiThinking]);

  const t = (key: keyof typeof translations['fr']) => {
    return translations[lang][key] || translations['fr'][key] || String(key);
  };

  const activeConv = conversations.find(c => c.id === activeConvId);

  const filtered = conversations.filter(c =>
    c.nom.toLowerCase().includes(recherche.toLowerCase())
  );

  // Placer l'Assistant IA tout en bas de la liste pour répondre à la demande de l'utilisateur
  const conversationsNormales = filtered.filter(c => c.id !== 'ai-assistant');
  const conversationIA = filtered.find(c => c.id === 'ai-assistant');
  const conversationsTriees = conversationIA 
    ? [...conversationsNormales, conversationIA] 
    : conversationsNormales;

  const totalNonLu = conversations.reduce((acc, c) => acc + c.nonLu, 0);

  // Traiter l'envoi d'un message
  const gererEnvoi = (texteEnvoye: string) => {
    if (!texteEnvoye.trim() || !activeConvId) return;

    // Ajouter le message de l'investisseur
    store.addMessageToConversation(activeConvId, 'investor', texteEnvoye);
    setMessageSaisi('');

    // Si c'est l'Assistant IA, déclencher la réponse intelligente
    if (activeConvId === 'ai-assistant') {
      declarerReponseIA(texteEnvoye);
    } else {
      // Simuler une réponse de la startup après 1.5 seconde
      setTimeout(() => {
        store.addMessageToConversation(
          activeConvId,
          'startup',
          lang === 'fr' 
            ? "Merci pour votre message ! Un membre de notre équipe fondatrice reviendra vers vous très rapidement pour fixer un créneau."
            : "Thank you for your message! A member of our founding team will get back to you very quickly to schedule a meeting."
        );
      }, 1500);
    }
  };

  // Traiter la recommandation IA
  const declarerReponseIA = (texte: string) => {
    setIsAiThinking(true);

    setTimeout(() => {
      const promptNettoye = texte.toLowerCase();
      
      // 1. Extraire le secteur d'activité
      const secteurs = ['fintech', 'agritech', 'edtech', 'greentech', 'healthtech'];
      let secteurTrouve = '';
      for (const s of secteurs) {
        if (promptNettoye.includes(s)) {
          secteurTrouve = s;
          break;
        }
      }

      // 2. Extraire le budget
      let budgetTrouve: number | null = null;
      
      // Matcher les k (ex: 200k, 150 k)
      const matchK = promptNettoye.match(/(\d+)\s*k/);
      if (matchK) {
        budgetTrouve = parseInt(matchK[1]) * 1000;
      } else {
        // Matcher les grands nombres (ex: 200000, 350 000)
        const matchNum = promptNettoye.replace(/\s/g, '').match(/(\d{5,})/);
        if (matchNum) {
          budgetTrouve = parseInt(matchNum[1]);
        }
      }

      // 3. Filtrer les startups
      const toutesLesStartups = store.getStartups();
      let startupsFiltrees = toutesLesStartups;

      if (secteurTrouve) {
        startupsFiltrees = startupsFiltrees.filter(s => s.secteur.toLowerCase() === secteurTrouve);
      }

      if (budgetTrouve) {
        startupsFiltrees = startupsFiltrees.filter(s => s.budget <= (budgetTrouve as number));
      }

      // Trier par score IA
      startupsFiltrees.sort((a, b) => b.score - a.score);

      let reponseIA = "";
      let startupRecommandee: Startup | null = null;

      if (startupsFiltrees.length > 0) {
        startupRecommandee = startupsFiltrees[0];
        const budgetLabel = budgetTrouve ? `${budgetTrouve.toLocaleString()} MAD` : (lang === 'fr' ? 'non spécifié' : 'unspecified');
        const secteurLabel = secteurTrouve ? secteurTrouve.toUpperCase() : (lang === 'fr' ? 'tous secteurs' : 'all sectors');
        
        reponseIA = lang === 'fr'
          ? `Après analyse de notre catalogue pour vos critères (Budget max: ${budgetLabel}, Secteur: ${secteurLabel}), j'ai identifié l'opportunité idéale d'investissement ! Voici la startup la plus performante :`
          : `After analyzing our catalog for your criteria (Max budget: ${budgetLabel}, Sector: ${secteurLabel}), I have identified the ideal investment opportunity! Here is the top-performing startup:`;
      } else {
        // Fallback si rien ne correspond exactement : proposer la meilleure startup générale
        const triees = [...toutesLesStartups].sort((a, b) => b.score - a.score);
        startupRecommandee = triees[0];
        reponseIA = lang === 'fr'
          ? `Je n'ai pas trouvé de startup correspondant exactement à vos critères en ce moment. Cependant, voici le projet le mieux classé et recommandé par notre IA sur la plateforme actuellement :`
          : `I couldn't find a startup matching your exact criteria at the moment. However, here is the top-rated project recommended by our AI on the platform right now:`;
      }

      // Ajouter la réponse textuelle
      store.addMessageToConversation('ai-assistant', 'ai', reponseIA);

      // Si on a une startup à recommander, insérer un message spécial structuré
      if (startupRecommandee) {
        setTimeout(() => {
          const scoreLabel = lang === 'fr' ? 'Score de viabilité IA' : 'AI Viability Score';
          const needLabel = lang === 'fr' ? 'Besoin de financement' : 'Funding needed';
          const basedLabel = lang === 'fr' ? 'Basée à' : 'Based in';
          const detailMsg = `🌟 **${startupRecommandee!.nom}** (${startupRecommandee!.secteur})\n📍 ${basedLabel} ${startupRecommandee!.ville}\n📈 ${scoreLabel} : ${startupRecommandee!.score}/100\n💰 ${needLabel} : ${startupRecommandee!.budget.toLocaleString()} MAD\n\n💡 _${startupRecommandee!.description}_`;
          
          store.addMessageToConversation('ai-assistant', 'ai', detailMsg);
          setIsAiThinking(false);
        }, 800);
      } else {
        setIsAiThinking(false);
      }

    }, 1200);
  };

  // Liste des puces rapides pour l'Assistant IA
  const suggestionsRapides = [
    { 
      label: lang === 'fr' ? 'Recommander FinTech (300k)' : 'Recommend FinTech (300k)', 
      text: t('suggestFintech') 
    },
    { 
      label: lang === 'fr' ? 'Meilleur EdTech (400k)' : 'Best EdTech (400k)', 
      text: t('suggestEdtech') 
    },
    { 
      label: lang === 'fr' ? 'Projets AgriTech (200k)' : 'AgriTech Projects (200k)', 
      text: t('suggestAgritech') 
    },
    { 
      label: lang === 'fr' ? 'Top GreenTech' : 'Top GreenTech', 
      text: t('suggestGreentech') 
    }
  ];

  // RENDER D'UNE CONVERSATION ACTIVE
  if (activeConvId && activeConv) {
    return (
      <SafeAreaView style={styles.container}>
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          style={{ flex: 1 }}
        >
          {/* Header de la discussion */}
          <View style={styles.chatHeader}>
            <TouchableOpacity style={styles.backBtn} onPress={() => setActiveConvId(null)}>
              <Ionicons name="arrow-back" size={24} color="#1a202c" />
            </TouchableOpacity>
            
            <View style={styles.chatHeaderInfo}>
              <View style={[styles.chatAvatar, activeConvId === 'ai-assistant' && { backgroundColor: '#1A3C6E' }]}>
                {activeConvId === 'ai-assistant' ? (
                  <Ionicons name="sparkles" size={18} color="#fff" />
                ) : (
                  <Text style={styles.chatAvatarTxt}>{activeConv.nom[0]}</Text>
                )}
              </View>
              <View>
                <Text style={styles.chatNom}>
                  {activeConv.id === 'ai-assistant' ? t('aiAssistant') : activeConv.nom}
                </Text>
                <Text style={styles.chatSecteur}>
                  {activeConv.id === 'ai-assistant' ? (lang === 'fr' ? 'Recommandations IA' : 'AI Recommendations') : activeConv.secteur}
                </Text>
              </View>
            </View>

            {activeConvId !== 'ai-assistant' && (
              <TouchableOpacity
                style={styles.detailsStartupLink}
                onPress={() => router.push(`/startup/${activeConv.id}`)}
              >
                <Ionicons name="information-circle-outline" size={24} color={BLEU_CLAIR} />
              </TouchableOpacity>
            )}
          </View>

          {/* Fil des messages */}
          <ScrollView
            ref={scrollViewRef}
            style={styles.chatMessagesContainer}
            contentContainerStyle={{ paddingVertical: 16, paddingHorizontal: 16 }}
            showsVerticalScrollIndicator={false}
          >
            {activeConv.messages.map((m) => {
              const isMe = m.sender === 'investor';
              // Adapter le message d'intro de l'IA à la langue
              let textToDisplay = m.text;
              if (m.id === 'm-ai-1') {
                textToDisplay = t('aiIntro');
              }
              
              return (
                <View
                  key={m.id}
                  style={[
                    styles.messageRow,
                    isMe ? styles.messageRowMe : styles.messageRowOther
                  ]}
                >
                  {!isMe && (
                    <View style={[styles.miniAvatar, m.sender === 'ai' && { backgroundColor: '#1A3C6E' }]}>
                      {m.sender === 'ai' ? (
                        <Ionicons name="sparkles" size={10} color="#fff" />
                      ) : (
                        <Text style={styles.miniAvatarTxt}>{activeConv.nom[0]}</Text>
                      )}
                    </View>
                  )}
                  <View
                    style={[
                      styles.messageBubble,
                      isMe ? styles.bubbleMe : m.sender === 'ai' ? styles.bubbleAi : styles.bubbleOther
                    ]}
                  >
                    <Text style={[styles.messageTxt, isMe ? styles.txtMe : m.sender === 'ai' ? styles.txtAi : styles.txtOther]}>
                      {textToDisplay}
                    </Text>
                    <Text style={[styles.messageTime, isMe ? styles.timeMe : styles.timeOther]}>
                      {m.time === 'Maintenant' ? (lang === 'fr' ? 'Maintenant' : 'Now') : m.time}
                    </Text>
                  </View>
                </View>
              );
            })}

            {isAiThinking && (
              <View style={[styles.messageRow, styles.messageRowOther]}>
                <View style={[styles.miniAvatar, { backgroundColor: '#1A3C6E' }]}>
                  <Ionicons name="sparkles" size={10} color="#fff" />
                </View>
                <View style={[styles.messageBubble, styles.bubbleAi, { flexDirection: 'row', gap: 6, alignItems: 'center' }]}>
                  <Text style={styles.thinkingTxt}>{t('aiThinking')} </Text>
                  <Ionicons name="ellipsis-horizontal" size={14} color="#1a3c6e" />
                </View>
              </View>
            )}
          </ScrollView>

          {/* Puces de suggestion pour l'IA */}
          {activeConvId === 'ai-assistant' && !isAiThinking && (
            <View style={styles.suggestionsContainer}>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8, paddingHorizontal: 16 }}>
                {suggestionsRapides.map((s, idx) => (
                  <TouchableOpacity
                    key={idx}
                    style={styles.suggestionChip}
                    onPress={() => gererEnvoi(s.text)}
                  >
                    <Ionicons name="flash-outline" size={12} color={BLEU_CLAIR} style={{ marginRight: 4 }} />
                    <Text style={styles.suggestionLabel}>{s.label}</Text>
                  </TouchableOpacity>
                ))}
              </ScrollView>
            </View>
          )}

          {/* Input d'envoi */}
          <View style={styles.chatInputRow}>
            <TextInput
              style={styles.chatInput}
              placeholder={t('writeMessage')}
              placeholderTextColor="#a0aec0"
              value={messageSaisi}
              onChangeText={setMessageSaisi}
              onSubmitEditing={() => gererEnvoi(messageSaisi)}
            />
            <TouchableOpacity style={styles.sendBtn} onPress={() => gererEnvoi(messageSaisi)}>
              <Ionicons name="send" size={18} color="#fff" />
            </TouchableOpacity>
          </View>
        </KeyboardAvoidingView>
      </SafeAreaView>
    );
  }

  // RENDER DE LA LISTE DES DISCUSSIONS
  return (
    <SafeAreaView style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false}>
        {/* HEADER */}
        <View style={styles.header}>
          <View style={styles.headerTop}>
            <View>
              <Text style={styles.headerSub}>{lang === 'fr' ? 'Vos échanges 💬' : 'Your chats 💬'}</Text>
              <Text style={styles.headerTitle}>{t('messaging')}</Text>
            </View>
            {totalNonLu > 0 && (
              <View style={styles.nonLuBadge}>
                <Text style={styles.nonLuTxt}>
                  {totalNonLu} {lang === 'fr' ? 'non lus' : 'unread'}
                </Text>
              </View>
            )}
          </View>

          <View style={styles.searchBox}>
            <Ionicons name="search" size={18} color="#a0aec0" style={{ marginRight: 8 }} />
            <TextInput
              style={styles.searchInput}
              placeholder={lang === 'fr' ? 'Rechercher une conversation...' : 'Search conversation...'}
              placeholderTextColor="#a0aec0"
              value={recherche}
              onChangeText={setRecherche}
            />
          </View>
        </View>

        {/* LISTE CONVERSATIONS */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>
              {lang === 'fr' ? 'Discussions récentes' : 'Recent discussions'}
            </Text>
            <Text style={styles.sectionSub}>
              {conversationsTriees.length} {lang === 'fr' ? 'conversations' : 'conversations'}
            </Text>
          </View>

          {conversationsTriees.map(c => {
            const estIA = c.id === 'ai-assistant';
            // Afficher le dernier message traduit pour l'intro de l'IA
            let dernierMsg = c.dernier;
            if (estIA && c.messages.length === 1 && c.messages[0].id === 'm-ai-1') {
              dernierMsg = t('aiIntro');
            }
            
            return (
              <TouchableOpacity
                key={c.id}
                style={[styles.convCard, estIA && styles.convCardIA]}
                onPress={() => setActiveConvId(c.id)}
              >
                {/* Avatar */}
                <View style={[styles.avatar, estIA ? styles.avatarIA : styles.avatarNormal]}>
                  {estIA ? (
                    <Ionicons name="sparkles" size={22} color="#fff" />
                  ) : (
                    <Text style={styles.avatarTxt}>{c.nom[0]}</Text>
                  )}
                </View>

                {/* Contenu */}
                <View style={{ flex: 1 }}>
                  <View style={styles.convTop}>
                    <Text style={[styles.convNom, estIA && { color: BLEU_CLAIR, fontWeight: '800' }]}>
                      {estIA ? t('aiAssistant') : c.nom}
                    </Text>
                    <Text style={styles.convHeure}>
                      {c.heure === 'Maintenant' ? (lang === 'fr' ? 'Maintenant' : 'Now') : (c.heure === 'Hier' ? (lang === 'fr' ? 'Hier' : 'Yesterday') : c.heure)}
                    </Text>
                  </View>
                  <View style={styles.convBottom}>
                    <Text style={styles.convMsg} numberOfLines={1}>{dernierMsg}</Text>
                    {c.nonLu > 0 && (
                      <View style={styles.badge}>
                        <Text style={styles.badgeTxt}>{c.nonLu}</Text>
                      </View>
                    )}
                  </View>
                  <View style={[styles.secteurBadge, estIA ? styles.secteurBadgeIA : styles.secteurBadgeNormal]}>
                    <Text style={[styles.secteurTxt, estIA ? styles.secteurTxtIA : styles.secteurTxtNormal]}>
                      {estIA ? (lang === 'fr' ? 'Recommandations IA' : 'AI Recommendations') : c.secteur}
                    </Text>
                  </View>
                </View>
              </TouchableOpacity>
            );
          })}
        </View>

        <View style={{ height: 20 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f8fafc' },
  header: {
    backgroundColor: BLEU,
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 30,
    borderBottomLeftRadius: 24,
    borderBottomRightRadius: 24,
  },
  headerTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 20,
  },
  headerSub: { color: '#90cdf4', fontSize: 14, marginBottom: 4 },
  headerTitle: { color: '#fff', fontSize: 26, fontWeight: '700' },
  nonLuBadge: {
    backgroundColor: '#e53e3e',
    borderRadius: 20,
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  nonLuTxt: { color: '#fff', fontSize: 12, fontWeight: '700' },
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    borderRadius: 14,
    paddingHorizontal: 14,
    height: 46,
  },
  searchInput: { flex: 1, fontSize: 14, color: '#1a202c' },

  // AI Banner Card
  aiBannerCard: {
    marginHorizontal: 20,
    marginTop: 20,
    backgroundColor: BLEU_CLAIR,
    borderRadius: 18,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowRadius: 6,
    elevation: 3,
  },
  aiBannerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    flex: 1,
    paddingRight: 10,
  },
  aiIconCircle: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'rgba(255,255,255,0.2)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  aiBannerTitle: {
    color: '#fff',
    fontWeight: '800',
    fontSize: 15,
    marginBottom: 2,
  },
  aiBannerSub: {
    color: '#ebf4ff',
    fontSize: 11,
    lineHeight: 15,
  },

  // Conv List
  section: { paddingHorizontal: 20, marginTop: 24 },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'baseline',
    marginBottom: 14,
  },
  sectionTitle: { fontSize: 18, fontWeight: '700', color: '#1a202c' },
  sectionSub: { fontSize: 12, color: '#718096' },
  convCard: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 14,
    marginBottom: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    shadowColor: '#000', shadowOpacity: 0.05,
    shadowRadius: 6, elevation: 2,
  },
  convCardIA: {
    borderWidth: 1.5,
    borderColor: '#60a5fa',
    backgroundColor: '#eff6ff',
    shadowColor: '#2563eb',
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 3,
  },
  avatar: {
    width: 50, height: 50,
    borderRadius: 25,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarNormal: {
    backgroundColor: BLEU_CLAIR,
  },
  avatarIA: {
    backgroundColor: '#2563eb',
  },
  avatarTxt: { color: '#fff', fontSize: 20, fontWeight: '700' },
  convTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  convNom: { fontSize: 14, fontWeight: '700', color: '#1a202c' },
  convHeure: { fontSize: 11, color: '#a0aec0' },
  convBottom: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
  },
  convMsg: { fontSize: 12, color: '#718096', flex: 1 },
  badge: {
    backgroundColor: '#e53e3e',
    borderRadius: 10,
    width: 20, height: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  badgeTxt: { color: '#fff', fontSize: 10, fontWeight: '700' },
  
  secteurBadge: {
    alignSelf: 'flex-start',
    borderRadius: 6,
    paddingHorizontal: 8,
    paddingVertical: 2,
  },
  secteurBadgeNormal: {
    backgroundColor: '#ebf4ff',
  },
  secteurBadgeIA: {
    backgroundColor: '#dbeafe',
  },
  secteurTxt: { fontSize: 10, fontWeight: '600' },
  secteurTxtNormal: {
    color: BLEU_CLAIR,
  },
  secteurTxtIA: {
    color: '#1d4ed8',
  },

  // ── CHAT SCREEN STYLES ──
  chatHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    height: 64,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#e2e8f0',
  },
  backBtn: {
    padding: 6,
    borderRadius: 10,
    marginRight: 8,
  },
  chatHeaderInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    flex: 1,
  },
  chatAvatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: BLEU_CLAIR,
    alignItems: 'center',
    justifyContent: 'center',
  },
  chatAvatarTxt: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '700',
  },
  chatNom: {
    fontSize: 15,
    fontWeight: '700',
    color: '#1a202c',
  },
  chatSecteur: {
    fontSize: 11,
    color: '#718096',
  },
  detailsStartupLink: {
    padding: 8,
  },

  chatMessagesContainer: {
    flex: 1,
  },
  messageRow: {
    flexDirection: 'row',
    marginBottom: 14,
    gap: 8,
    maxWidth: '85%',
  },
  messageRowMe: {
    alignSelf: 'flex-end',
    flexDirection: 'row-reverse',
  },
  messageRowOther: {
    alignSelf: 'flex-start',
  },
  miniAvatar: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: BLEU_CLAIR,
    alignItems: 'center',
    justifyContent: 'center',
    alignSelf: 'flex-end',
  },
  miniAvatarTxt: {
    color: '#fff',
    fontSize: 10,
    fontWeight: '700',
  },
  messageBubble: {
    borderRadius: 16,
    paddingHorizontal: 14,
    paddingVertical: 10,
    shadowColor: '#000',
    shadowOpacity: 0.02,
    shadowRadius: 2,
    elevation: 1,
  },
  bubbleMe: {
    backgroundColor: BLEU_CLAIR,
    borderBottomRightRadius: 2,
  },
  bubbleOther: {
    backgroundColor: '#fff',
    borderBottomLeftRadius: 2,
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  bubbleAi: {
    backgroundColor: '#e6fffa',
    borderBottomLeftRadius: 2,
    borderWidth: 1.5,
    borderColor: '#b2f5ea',
  },
  messageTxt: {
    fontSize: 13.5,
    lineHeight: 18,
  },
  txtMe: {
    color: '#fff',
  },
  txtOther: {
    color: '#2d3748',
  },
  txtAi: {
    color: '#1a3c6e',
    fontWeight: '500',
  },
  messageTime: {
    fontSize: 9,
    marginTop: 4,
    alignSelf: 'flex-end',
  },
  timeMe: {
    color: '#93c5fd',
  },
  timeOther: {
    color: '#a0aec0',
  },

  thinkingTxt: {
    fontSize: 12.5,
    color: '#1a3c6e',
    fontStyle: 'italic',
  },

  // Suggestions panel
  suggestionsContainer: {
    paddingVertical: 10,
    backgroundColor: '#fff',
    borderTopWidth: 1,
    borderTopColor: '#edf2f7',
  },
  suggestionChip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#ebf4ff',
    borderRadius: 20,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderWidth: 1,
    borderColor: '#bee3f8',
  },
  suggestionLabel: {
    fontSize: 11.5,
    color: BLEU_CLAIR,
    fontWeight: '600',
  },

  // Chat Input
  chatInputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: '#fff',
    borderTopWidth: 1,
    borderTopColor: '#e2e8f0',
    gap: 10,
  },
  chatInput: {
    flex: 1,
    backgroundColor: '#f7fafc',
    borderRadius: 20,
    paddingHorizontal: 16,
    paddingVertical: 8,
    fontSize: 14,
    color: '#1a202c',
    maxHeight: 100,
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  sendBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: BLEU_CLAIR,
    alignItems: 'center',
    justifyContent: 'center',
  },
});