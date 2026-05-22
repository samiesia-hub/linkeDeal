import { useState, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
  Modal,
  TextInput,
  Alert,
  Dimensions,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import store, { Startup } from '../../constants/store';
import { translations } from '../../constants/translations';

const { width } = Dimensions.get('window');

export default function DetailStartup() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const [startup, setStartup] = useState<Startup | null>(null);
  const [modalInvestirVisible, setModalInvestirVisible] = useState(false);
  const [montantSaisi, setMontantSaisi] = useState('');
  const [investiAvecSucces, setInvestiAvecSucces] = useState(false);
  const [lang, setLang] = useState(store.getLanguage());

  // Charger la startup et souscrire au store pour rester à jour
  useEffect(() => {
    const charger = () => {
      const data = store.getStartups().find(s => s.id === id);
      if (data) {
        setStartup(data);
      }
      setLang(store.getLanguage());
    };
    charger();
    return store.subscribe(charger);
  }, [id]);

  const t = (key: keyof typeof translations['fr']) => {
    return translations[lang][key] || translations['fr'][key] || String(key);
  };

  const getScoreText = () => {
    if (!startup) return '';
    if (startup.score >= 85) return t('excellent');
    if (startup.score >= 75) return t('promising');
    return t('initialStage');
  };

  if (!startup) {
    return (
      <SafeAreaView style={styles.containerErreur}>
        <Ionicons name="alert-circle" size={64} color="#e53e3e" />
        <Text style={styles.erreurTxt}>
          {lang === 'fr' ? 'Startup introuvable ou projet non publié.' : 'Startup not found or project not published.'}
        </Text>
        <TouchableOpacity style={styles.retourBtn} onPress={() => router.back()}>
          <Text style={styles.retourBtnTxt}>
            {lang === 'fr' ? "Retour à l'accueil" : 'Back to Home'}
          </Text>
        </TouchableOpacity>
      </SafeAreaView>
    );
  }

  // Calculs financiers
  const budgetTotal = startup.budget;
  const minimumTicket = Math.round(budgetTotal * 0.1); // Ticket minimum de 10%
  const simulationFinance = Math.round(budgetTotal * 0.42); // 42% déjà financés
  const pourcentageFinance = 42;

  const gererInvestissement = () => {
    const montant = parseFloat(montantSaisi.replace(/\s/g, ''));
    if (isNaN(montant) || montant <= 0) {
      Alert.alert(
        lang === 'fr' ? "Erreur" : "Error",
        lang === 'fr' ? "Veuillez saisir un montant d'investissement valide." : "Please enter a valid investment amount."
      );
      return;
    }
    if (montant < minimumTicket) {
      Alert.alert(
        lang === 'fr' ? "Ticket Minimum non atteint" : "Minimum Ticket not reached",
        lang === 'fr'
          ? `Le ticket minimum pour investir dans ce projet est de ${minimumTicket.toLocaleString()} MAD.`
          : `The minimum ticket to invest in this project is ${minimumTicket.toLocaleString()} MAD.`
      );
      return;
    }

    // Effectuer l'investissement dans le store
    store.investInStartup(startup.id, montant);
    setInvestiAvecSucces(true);
    setMontantSaisi('');
  };

  const gererContact = () => {
    store.createNewConversation(startup.id, startup.nom, startup.secteur);
    router.push('/messagerie');
  };

  return (
    <SafeAreaView style={styles.container}>
      {/* ── HEADER NAVIGATION ── */}
      <View style={styles.navBar}>
        <TouchableOpacity style={styles.navIconBtn} onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={24} color="#1a202c" />
        </TouchableOpacity>
        <Text style={styles.navTitle}>{startup.nom}</Text>
        <TouchableOpacity style={styles.navIconBtn} onPress={gererContact}>
          <Ionicons name="chatbubble-ellipses-outline" size={24} color="#2563eb" />
        </TouchableOpacity>
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 100 }}>
        {/* ── BANNIÈRE DESIGN ── */}
        <View style={styles.banniere}>
          <View style={styles.avatarStartup}>
            <Ionicons name="rocket" size={48} color="#fff" />
          </View>
          <View style={styles.banniereContent}>
            <View style={styles.secteurBadge}>
              <Text style={styles.secteurTxt}>{startup.secteur}</Text>
            </View>
            <Text style={styles.nomStartup}>{startup.nom}</Text>
            <View style={styles.villeRow}>
              <Ionicons name="location" size={14} color="#90cdf4" />
              <Text style={styles.villeTxt}>
                {startup.ville}, {lang === 'fr' ? 'Maroc' : 'Morocco'}
              </Text>
            </View>
          </View>
        </View>

        {/* ── STATISTIQUES FINANCIÈRES & IA ── */}
        <View style={styles.sectionStats}>
          <View style={styles.statBoxPrincipal}>
            <Text style={styles.scoreIAVal}>{startup.score}</Text>
            <Text style={styles.scoreIALabel}>{t('globalScore')}</Text>
            <View style={styles.scoreIABadge}>
              <Ionicons name="sparkles" size={10} color="#276749" />
              <Text style={styles.scoreIABadgeTxt}> {getScoreText()}</Text>
            </View>
          </View>

          <View style={styles.statBoxCol}>
            <View style={styles.statBoxMini}>
              <Ionicons name="cash-outline" size={18} color="#2563eb" />
              <View>
                <Text style={styles.miniVal}>{(startup.budget / 1000).toFixed(0)}k MAD</Text>
                <Text style={styles.miniLabel}>{t('needTotal')}</Text>
              </View>
            </View>

            <View style={styles.statBoxMini}>
              <Ionicons name="people-outline" size={18} color="#1D9E75" />
              <View>
                <Text style={styles.miniVal}>
                  {startup.equipe} {lang === 'fr' ? 'membres' : 'members'}
                </Text>
                <Text style={styles.miniLabel}>{lang === 'fr' ? 'Équipe' : 'Team'}</Text>
              </View>
            </View>

            <View style={styles.statBoxMini}>
              <Ionicons name="trending-up-outline" size={18} color="#d69e2e" />
              <View>
                <Text style={styles.miniVal}>{startup.stade}</Text>
                <Text style={styles.miniLabel}>{lang === 'fr' ? 'Développement' : 'Development'}</Text>
              </View>
            </View>
          </View>
        </View>

        {/* ── BARRE DE PROGRESSION DU FINANCEMENT ── */}
        <View style={styles.sectionFinance}>
          <View style={styles.financeHeader}>
            <Text style={styles.financeTitle}>{t('fundingInProgress')}</Text>
            <Text style={styles.financePourcentage}>
              {pourcentageFinance}% {lang === 'fr' ? 'sécurisés' : 'secured'}
            </Text>
          </View>
          <View style={styles.progressBg}>
            <View style={[styles.progressFill, { width: `${pourcentageFinance}%` }]} />
          </View>
          <View style={styles.financeDetailsRow}>
            <View>
              <Text style={styles.financeMtnVal}>{simulationFinance.toLocaleString()} MAD</Text>
              <Text style={styles.financeMtnLabel}>{t('received')}</Text>
            </View>
            <View style={{ alignItems: 'flex-end' }}>
              <Text style={styles.financeMtnVal}>{startup.budget.toLocaleString()} MAD</Text>
              <Text style={styles.financeMtnLabel}>{t('target')}</Text>
            </View>
          </View>
        </View>

        {/* ── DESCRIPTION DU PROJET ── */}
        <View style={styles.sectionCard}>
          <Text style={styles.cardSectionTitle}>{t('aboutProject')}</Text>
          <Text style={styles.startupDescription}>{startup.description}</Text>
          <Text style={styles.startupExtendedDesc}>{t('defaultExtendedDesc')}</Text>
        </View>

        {/* ── ANALYSE IA DÉTAILLÉE ── */}
        <View style={styles.sectionCardIA}>
          <View style={styles.iaHeaderCard}>
            <Ionicons name="sparkles" size={20} color="#fff" />
            <Text style={styles.iaHeaderTitle}>{t('aiAuditReport')}</Text>
          </View>

          <View style={styles.iaCardBody}>
            {/* Jauges de scores détaillés */}
            {startup.scoreDetails && (
              <View style={styles.scoresJaugesContainer}>
                <Text style={styles.iaSubTitle}>{t('thematicScores')}</Text>

                <View style={styles.jaugeRow}>
                  <Text style={styles.jaugeLabel}>{t('marketPotential')}</Text>
                  <View style={styles.jaugeBg}>
                    <View style={[styles.jaugeFill, { width: `${startup.scoreDetails.marche}%`, backgroundColor: '#48bb78' }]} />
                  </View>
                  <Text style={styles.jaugeVal}>{startup.scoreDetails.marche}/100</Text>
                </View>

                <View style={styles.jaugeRow}>
                  <Text style={styles.jaugeLabel}>{t('teamSkills')}</Text>
                  <View style={styles.jaugeBg}>
                    <View style={[styles.jaugeFill, { width: `${startup.scoreDetails.equipe}%`, backgroundColor: '#3182ce' }]} />
                  </View>
                  <Text style={styles.jaugeVal}>{startup.scoreDetails.equipe}/100</Text>
                </View>

                <View style={styles.jaugeRow}>
                  <Text style={styles.jaugeLabel}>{t('productFeasibility')}</Text>
                  <View style={styles.jaugeBg}>
                    <View style={[styles.jaugeFill, { width: `${startup.scoreDetails.produit}%`, backgroundColor: '#d69e2e' }]} />
                  </View>
                  <Text style={styles.jaugeVal}>{startup.scoreDetails.produit}/100</Text>
                </View>

                <View style={styles.jaugeRow}>
                  <Text style={styles.jaugeLabel}>{t('financialHealth')}</Text>
                  <View style={styles.jaugeBg}>
                    <View style={[styles.jaugeFill, { width: `${startup.scoreDetails.finance}%`, backgroundColor: '#e53e3e' }]} />
                  </View>
                  <Text style={styles.jaugeVal}>{startup.scoreDetails.finance}/100</Text>
                </View>
              </View>
            )}

            {/* Forces principales */}
            {startup.forces && startup.forces.length > 0 && (
              <View style={styles.pointsListContainer}>
                <Text style={[styles.iaSubTitle, { color: '#2f855a', marginTop: 16 }]}>
                  <Ionicons name="checkmark-circle" size={16} color="#2f855a" /> {t('keyStrengths')}
                </Text>
                {startup.forces.map((f, i) => (
                  <View key={i} style={styles.pointRow}>
                    <Ionicons name="play" size={10} color="#48bb78" style={{ marginTop: 4 }} />
                    <Text style={styles.pointTxt}>{f}</Text>
                  </View>
                ))}
              </View>
            )}

            {/* Recommandations IA */}
            {startup.recommandations && startup.recommandations.length > 0 && (
              <View style={styles.pointsListContainer}>
                <Text style={[styles.iaSubTitle, { color: '#b7791f', marginTop: 16 }]}>
                  <Ionicons name="bulb" size={16} color="#b7791f" /> {t('aiRecommendations')}
                </Text>
                {startup.recommandations.map((r, i) => (
                  <View key={i} style={styles.pointRow}>
                    <Ionicons name="arrow-forward" size={10} color="#dd6b20" style={{ marginTop: 4 }} />
                    <Text style={styles.pointTxt}>{r}</Text>
                  </View>
                ))}
              </View>
            )}
          </View>
        </View>

        {/* ── ÉQUIPE FONDATRICE ── */}
        <View style={styles.sectionCard}>
          <Text style={styles.cardSectionTitle}>{t('foundingTeam')}</Text>
          <View style={styles.teamCard}>
            <View style={styles.teamAvatar}>
              <Text style={styles.teamAvatarTxt}>F1</Text>
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.teamNom}>Mehdi Alami</Text>
              <Text style={styles.teamPoste}>
                {lang === 'fr' ? 'Co-Fondateur & CEO' : 'Co-Founder & CEO'}
              </Text>
              <Text style={styles.teamBio}>
                {lang === 'fr'
                  ? "Ingénieur d'État, ex-Lead Developer avec 8 ans d'expérience dans les technologies web et mobile."
                  : "State Engineer, ex-Lead Developer with 8 years of experience in web and mobile technologies."}
              </Text>
            </View>
          </View>

          <View style={[styles.teamCard, { marginTop: 12 }]}>
            <View style={[styles.teamAvatar, { backgroundColor: '#1D9E75' }]}>
              <Text style={styles.teamAvatarTxt}>F2</Text>
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.teamNom}>Sara Bennani</Text>
              <Text style={styles.teamPoste}>
                {lang === 'fr' ? 'Co-Fondatrice & COO' : 'Co-Founder & COO'}
              </Text>
              <Text style={styles.teamBio}>
                {lang === 'fr'
                  ? "Diplômée de l'ISCAE, spécialisée en business development et marketing d'acquisition client."
                  : "ISCAE Graduate, specialized in business development and customer acquisition marketing."}
              </Text>
            </View>
          </View>
        </View>
      </ScrollView>

      {/* ── DOCK BOUTONS D'ACTION EN BAS ── */}
      <View style={styles.actionDock}>
        <TouchableOpacity style={styles.contactBtn} onPress={gererContact}>
          <Ionicons name="chatbubbles" size={20} color="#2563eb" />
          <Text style={styles.contactBtnTxt}>{t('contact')}</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.investirBtn} onPress={() => setModalInvestirVisible(true)}>
          <Ionicons name="cash" size={20} color="#fff" />
          <Text style={styles.investirBtnTxt}>{t('invest')}</Text>
        </TouchableOpacity>
      </View>

      {/* ── MODAL INVESTIR ── */}
      <Modal
        visible={modalInvestirVisible}
        transparent={true}
        animationType="slide"
        onRequestClose={() => {
          setModalInvestirVisible(false);
          setInvestiAvecSucces(false);
        }}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContainer}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>{t('enterInvestment')}</Text>
              <TouchableOpacity
                onPress={() => {
                  setModalInvestirVisible(false);
                  setInvestiAvecSucces(false);
                }}
              >
                <Ionicons name="close" size={24} color="#4a5568" />
              </TouchableOpacity>
            </View>

            {!investiAvecSucces ? (
              <View style={styles.modalBody}>
                <Text style={styles.modalStartupNom}>{startup.nom}</Text>
                <Text style={styles.modalInfoTxt}>
                  {t('minTicketRequired').replace('{amount}', minimumTicket.toLocaleString())}
                </Text>

                <View style={styles.inputContainer}>
                  <TextInput
                    style={styles.modalInput}
                    placeholder={lang === 'fr' ? `Montant (min ${minimumTicket.toLocaleString()})` : `Amount (min ${minimumTicket.toLocaleString()})`}
                    keyboardType="numeric"
                    placeholderTextColor="#a0aec0"
                    value={montantSaisi}
                    onChangeText={setMontantSaisi}
                  />
                  <Text style={styles.inputDevise}>MAD</Text>
                </View>

                {/* Boutons de montants rapides */}
                <View style={styles.quickAmountsRow}>
                  {[minimumTicket, minimumTicket * 2, minimumTicket * 4].map(amt => (
                    <TouchableOpacity
                      key={amt}
                      style={styles.quickAmtBtn}
                      onPress={() => setMontantSaisi(amt.toString())}
                    >
                      <Text style={styles.quickAmtTxt}>{(amt / 1000).toFixed(0)}k MAD</Text>
                    </TouchableOpacity>
                  ))}
                </View>

                <TouchableOpacity style={styles.validerInvestBtn} onPress={gererInvestissement}>
                  <Text style={styles.validerInvestBtnTxt}>{t('confirmInvestment')}</Text>
                </TouchableOpacity>
              </View>
            ) : (
              <View style={styles.successContainer}>
                <View style={styles.successCircle}>
                  <Ionicons name="checkmark" size={48} color="#fff" />
                </View>
                <Text style={styles.successTitle}>{t('congrats')}</Text>
                <Text style={styles.successSub}>
                  {t('investSuccess').replace('{name}', startup.nom)}
                </Text>
                <Text style={styles.successPortfolioTxt}>
                  {t('investAdded')}
                </Text>
                <TouchableOpacity
                  style={styles.successFermerBtn}
                  onPress={() => {
                    setModalInvestirVisible(false);
                    setInvestiAvecSucces(false);
                  }}
                >
                  <Text style={styles.successFermerTxt}>{t('close')}</Text>
                </TouchableOpacity>
              </View>
            )}
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const BLEU = '#1a3c6e';
const BLEU_CLAIR = '#2563eb';

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f0f4f8',
  },
  containerErreur: {
    flex: 1,
    backgroundColor: '#f0f4f8',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 20,
    gap: 16,
  },
  erreurTxt: {
    fontSize: 16,
    color: '#4a5568',
    textAlign: 'center',
    fontWeight: '500',
  },
  retourBtn: {
    backgroundColor: BLEU_CLAIR,
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 12,
  },
  retourBtnTxt: {
    color: '#fff',
    fontWeight: '700',
  },

  // Navbar
  navBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    height: 60,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#e2e8f0',
  },
  navIconBtn: {
    padding: 8,
    borderRadius: 10,
  },
  navTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#1a202c',
  },

  // Bannière
  banniere: {
    backgroundColor: BLEU,
    padding: 20,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
    borderBottomLeftRadius: 24,
    borderBottomRightRadius: 24,
  },
  avatarStartup: {
    width: 80,
    height: 80,
    backgroundColor: 'rgba(255, 255, 255, 0.15)',
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  banniereContent: {
    flex: 1,
  },
  secteurBadge: {
    backgroundColor: BLEU_CLAIR,
    borderRadius: 6,
    paddingHorizontal: 8,
    paddingVertical: 3,
    alignSelf: 'flex-start',
    marginBottom: 6,
  },
  secteurTxt: {
    color: '#fff',
    fontSize: 11,
    fontWeight: '700',
  },
  nomStartup: {
    color: '#fff',
    fontSize: 22,
    fontWeight: '800',
    marginBottom: 4,
  },
  villeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  villeTxt: {
    color: '#90cdf4',
    fontSize: 13,
  },

  // Stats
  sectionStats: {
    flexDirection: 'row',
    paddingHorizontal: 20,
    marginTop: 20,
    gap: 12,
  },
  statBoxPrincipal: {
    flex: 1.1,
    backgroundColor: '#fff',
    borderRadius: 18,
    padding: 16,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOpacity: 0.04,
    shadowRadius: 6,
    elevation: 2,
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  scoreIAVal: {
    fontSize: 36,
    fontWeight: '800',
    color: BLEU,
  },
  scoreIALabel: {
    fontSize: 11,
    color: '#718096',
    fontWeight: '600',
    marginTop: 2,
    marginBottom: 6,
  },
  scoreIABadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#c6f6d5',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 20,
  },
  scoreIABadgeTxt: {
    color: '#276749',
    fontSize: 10,
    fontWeight: '700',
  },
  statBoxCol: {
    flex: 1,
    gap: 8,
  },
  statBoxMini: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 10,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    shadowColor: '#000',
    shadowOpacity: 0.03,
    shadowRadius: 4,
    elevation: 1,
  },
  miniVal: {
    fontSize: 13,
    fontWeight: '700',
    color: '#1a202c',
  },
  miniLabel: {
    fontSize: 10,
    color: '#718096',
  },

  // Finance Section
  sectionFinance: {
    backgroundColor: '#fff',
    marginHorizontal: 20,
    marginTop: 16,
    padding: 16,
    borderRadius: 18,
    shadowColor: '#000',
    shadowOpacity: 0.04,
    shadowRadius: 6,
    elevation: 2,
  },
  financeHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  financeTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: '#1a202c',
  },
  financePourcentage: {
    fontSize: 13,
    fontWeight: '700',
    color: BLEU_CLAIR,
  },
  progressBg: {
    height: 8,
    backgroundColor: '#edf2f7',
    borderRadius: 4,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: BLEU_CLAIR,
    borderRadius: 4,
  },
  financeDetailsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 10,
  },
  financeMtnVal: {
    fontSize: 13,
    fontWeight: '700',
    color: '#1a202c',
  },
  financeMtnLabel: {
    fontSize: 10,
    color: '#718096',
    marginTop: 2,
  },

  // General Card
  sectionCard: {
    backgroundColor: '#fff',
    marginHorizontal: 20,
    marginTop: 16,
    padding: 16,
    borderRadius: 18,
    shadowColor: '#000',
    shadowOpacity: 0.04,
    shadowRadius: 6,
    elevation: 2,
  },
  cardSectionTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: '#1a202c',
    marginBottom: 10,
    borderLeftWidth: 3,
    borderLeftColor: BLEU_CLAIR,
    paddingLeft: 8,
  },
  startupDescription: {
    fontSize: 13,
    color: '#4a5568',
    lineHeight: 18,
    fontWeight: '500',
  },
  startupExtendedDesc: {
    fontSize: 13,
    color: '#718096',
    lineHeight: 18,
    marginTop: 8,
  },

  // IA Audit Card
  sectionCardIA: {
    backgroundColor: BLEU,
    marginHorizontal: 20,
    marginTop: 16,
    borderRadius: 18,
    shadowColor: '#000',
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 3,
    overflow: 'hidden',
  },
  iaHeaderCard: {
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  iaHeaderTitle: {
    color: '#fff',
    fontWeight: '700',
    fontSize: 15,
  },
  iaCardBody: {
    padding: 16,
    backgroundColor: '#fff',
    borderBottomLeftRadius: 18,
    borderBottomRightRadius: 18,
  },
  iaSubTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: '#4a5568',
    marginBottom: 10,
  },
  scoresJaugesContainer: {
    gap: 10,
  },
  jaugeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },
  jaugeLabel: {
    fontSize: 11,
    color: '#718096',
    width: 100,
    fontWeight: '600',
  },
  jaugeBg: {
    flex: 1,
    height: 6,
    backgroundColor: '#edf2f7',
    borderRadius: 3,
    overflow: 'hidden',
  },
  jaugeFill: {
    height: '100%',
    borderRadius: 3,
  },
  jaugeVal: {
    fontSize: 11,
    fontWeight: '700',
    color: '#4a5568',
    width: 45,
    textAlign: 'right',
  },
  pointsListContainer: {
    marginTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#edf2f7',
    paddingTop: 10,
  },
  pointRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 8,
    marginTop: 6,
  },
  pointTxt: {
    fontSize: 12,
    color: '#4a5568',
    lineHeight: 16,
    flex: 1,
  },

  // Team
  teamCard: {
    flexDirection: 'row',
    gap: 12,
    backgroundColor: '#f7fafc',
    padding: 12,
    borderRadius: 12,
    alignItems: 'flex-start',
  },
  teamAvatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: BLEU_CLAIR,
    alignItems: 'center',
    justifyContent: 'center',
  },
  teamAvatarTxt: {
    color: '#fff',
    fontWeight: '700',
    fontSize: 14,
  },
  teamNom: {
    fontSize: 13,
    fontWeight: '700',
    color: '#1a202c',
  },
  teamPoste: {
    fontSize: 11,
    color: BLEU_CLAIR,
    fontWeight: '600',
    marginBottom: 4,
  },
  teamBio: {
    fontSize: 11,
    color: '#718096',
    lineHeight: 15,
  },

  // Bottom action dock
  actionDock: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: 76,
    backgroundColor: '#fff',
    borderTopWidth: 1,
    borderTopColor: '#e2e8f0',
    flexDirection: 'row',
    paddingHorizontal: 20,
    alignItems: 'center',
    gap: 14,
  },
  contactBtn: {
    flex: 1,
    height: 48,
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: '#cbd5e0',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  contactBtnTxt: {
    color: '#4a5568',
    fontWeight: '700',
    fontSize: 14,
  },
  investirBtn: {
    flex: 1.5,
    height: 48,
    borderRadius: 14,
    backgroundColor: BLEU_CLAIR,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  investirBtnTxt: {
    color: '#fff',
    fontWeight: '700',
    fontSize: 14,
  },

  // Modal
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'flex-end',
  },
  modalContainer: {
    backgroundColor: '#fff',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingTop: 16,
    paddingHorizontal: 20,
    paddingBottom: 40,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderBottomWidth: 1,
    borderBottomColor: '#edf2f7',
    paddingBottom: 12,
  },
  modalTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#1a202c',
  },
  modalBody: {
    marginTop: 14,
  },
  modalStartupNom: {
    fontSize: 18,
    fontWeight: '800',
    color: BLEU,
    marginBottom: 6,
  },
  modalInfoTxt: {
    fontSize: 12,
    color: '#718096',
    lineHeight: 16,
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1.5,
    borderColor: '#e2e8f0',
    borderRadius: 14,
    marginTop: 16,
    paddingHorizontal: 16,
    height: 52,
  },
  modalInput: {
    flex: 1,
    fontSize: 16,
    fontWeight: '700',
    color: '#1a202c',
  },
  inputDevise: {
    fontSize: 14,
    fontWeight: '700',
    color: '#718096',
  },
  quickAmountsRow: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 12,
    marginBottom: 20,
  },
  quickAmtBtn: {
    flex: 1,
    backgroundColor: '#f7fafc',
    borderRadius: 10,
    height: 38,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  quickAmtTxt: {
    fontSize: 11,
    color: '#4a5568',
    fontWeight: '700',
  },
  validerInvestBtn: {
    backgroundColor: '#1D9E75',
    height: 48,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  validerInvestBtnTxt: {
    color: '#fff',
    fontWeight: '700',
    fontSize: 14,
  },

  // Success screen in modal
  successContainer: {
    alignItems: 'center',
    paddingVertical: 20,
  },
  successCircle: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: '#48bb78',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },
  successTitle: {
    fontSize: 20,
    fontWeight: '800',
    color: '#1a202c',
    marginBottom: 8,
  },
  successSub: {
    fontSize: 13,
    color: '#4a5568',
    textAlign: 'center',
    lineHeight: 18,
    marginHorizontal: 10,
  },
  successPortfolioTxt: {
    fontSize: 11,
    color: '#718096',
    textAlign: 'center',
    marginTop: 8,
    marginBottom: 20,
    marginHorizontal: 20,
  },
  successFermerBtn: {
    backgroundColor: BLEU,
    height: 46,
    borderRadius: 12,
    width: '100%',
    alignItems: 'center',
    justifyContent: 'center',
  },
  successFermerTxt: {
    color: '#fff',
    fontWeight: '700',
  },
});
