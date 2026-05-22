import { useState, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
  Modal,
  Alert,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { SECTEURS } from '../constants/data';
import store, { Startup, AppNotification } from '../constants/store';
import { translations } from '../constants/translations';

export default function Accueil() {
  const [startups, setStartups] = useState<Startup[]>([]);
  const [recherche, setRecherche] = useState('');
  const [secteurActif, setSecteurActif] = useState('Tous');
  const router = useRouter();

  // États pour la Traduction
  const [lang, setLang] = useState(store.getLanguage());

  // États pour les Notifications
  const [notifications, setNotifications] = useState<AppNotification[]>([]);
  const [notifModalVisible, setNotifModalVisible] = useState(false);

  // États pour l'Investissement Rapide depuis le Flux
  const [modalInvestirVisible, setModalInvestirVisible] = useState(false);
  const [startupSelected, setStartupSelected] = useState<Startup | null>(null);
  const [montantSaisi, setMontantSaisi] = useState('');
  const [investiAvecSucces, setInvestiAvecSucces] = useState(false);

  // Souscrire au store pour actualiser les données
  useEffect(() => {
    const charger = () => {
      setStartups(store.getStartups());
      setLang(store.getLanguage());
      setNotifications(store.getNotifications());
    };
    charger();
    return store.subscribe(charger);
  }, []);

  const t = (key: keyof typeof translations['fr']) => {
    return translations[lang][key] || translations['fr'][key] || String(key);
  };

  const startupsFiltrees = startups.filter(s => {
    const matchRecherche = s.nom.toLowerCase().includes(recherche.toLowerCase());
    const matchSecteur = secteurActif === 'Tous' || s.secteur === secteurActif;
    return matchRecherche && matchSecteur;
  }).sort((a, b) => b.score - a.score);

  const topPicks = startups.filter(s => s.topPick);
  const nonLuCount = notifications.filter(n => !n.read).length;

  const ouvrirNotifications = () => {
    setNotifModalVisible(true);
    store.markNotificationsAsRead();
  };

  const openModalInvestir = (startup: Startup) => {
    setStartupSelected(startup);
    setMontantSaisi('');
    setInvestiAvecSucces(false);
    setModalInvestirVisible(true);
  };

  const gererInvestissement = () => {
    if (!startupSelected) return;
    const budgetTotal = startupSelected.budget;
    const minimumTicket = Math.round(budgetTotal * 0.1);
    const montant = parseFloat(montantSaisi.replace(/\s/g, ''));

    if (isNaN(montant) || montant <= 0) {
      Alert.alert(t('formIncomplete'), t('formIncomplete'));
      return;
    }
    if (montant < minimumTicket) {
      Alert.alert(
        lang === 'fr' ? "Ticket Minimum non atteint" : "Min Ticket not reached",
        t('minTicketRequired').replace('{amount}', minimumTicket.toLocaleString())
      );
      return;
    }

    store.investInStartup(startupSelected.id, montant);
    setInvestiAvecSucces(true);
    setMontantSaisi('');
  };

  return (
    <SafeAreaView style={styles.container}>
      {/* ── BARRE DE NOTIFICATIONS MODAL ── */}
      <Modal
        visible={notifModalVisible}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setNotifModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.notifContainer}>
            <View style={styles.modalHeader}>
              <View style={styles.notifHeaderTitleRow}>
                <Ionicons name="notifications" size={22} color="#1a3c6e" />
                <Text style={styles.modalTitle}>{t('notificationsTitle')}</Text>
              </View>
              <TouchableOpacity onPress={() => setNotifModalVisible(false)}>
                <Ionicons name="close" size={24} color="#4a5568" />
              </TouchableOpacity>
            </View>

            <ScrollView style={styles.notifScroll}>
              {notifications.length === 0 ? (
                <View style={styles.emptyNotifs}>
                  <Ionicons name="notifications-off-outline" size={48} color="#a0aec0" />
                  <Text style={styles.emptyNotifsTxt}>{t('noNotifications')}</Text>
                </View>
              ) : (
                notifications.map((n) => (
                  <View key={n.id} style={[styles.notifItem, !n.read && styles.notifUnread]}>
                    <View style={styles.notifIconContainer}>
                      <Ionicons 
                        name={n.textFr.includes('Investissement') || n.textFr.includes('investissement') ? 'cash' : 'rocket'} 
                        size={18} 
                        color="#fff" 
                      />
                    </View>
                    <View style={{ flex: 1 }}>
                      <Text style={styles.notifText}>
                        {lang === 'fr' ? n.textFr : n.textEn}
                      </Text>
                      <Text style={styles.notifDate}>{n.date}</Text>
                    </View>
                  </View>
                ))
              )}
            </ScrollView>

            {notifications.length > 0 && (
              <TouchableOpacity 
                style={styles.clearNotifsBtn} 
                onPress={() => store.clearNotifications()}
              >
                <Text style={styles.clearNotifsBtnTxt}>{t('clearAll')}</Text>
              </TouchableOpacity>
            )}
          </View>
        </View>
      </Modal>

      {/* ── MODAL INVESTIR DEPUIS LE FLUX ── */}
      <Modal
        visible={modalInvestirVisible}
        transparent={true}
        animationType="slide"
        onRequestClose={() => setModalInvestirVisible(false)}
      >
        <View style={styles.modalOverlay}>
          {startupSelected && (
            <View style={styles.investModalContainer}>
              <View style={styles.modalHeader}>
                <Text style={styles.modalTitle}>{t('enterInvestment')}</Text>
                <TouchableOpacity onPress={() => setModalInvestirVisible(false)}>
                  <Ionicons name="close" size={24} color="#4a5568" />
                </TouchableOpacity>
              </View>

              {!investiAvecSucces ? (
                <View style={styles.modalBody}>
                  <Text style={styles.modalStartupNom}>{startupSelected.nom}</Text>
                  <Text style={styles.modalInfoTxt}>
                    {t('minTicketRequired').replace('{amount}', Math.round(startupSelected.budget * 0.1).toLocaleString())}
                  </Text>

                  <View style={styles.inputContainer}>
                    <TextInput
                      style={styles.modalInput}
                      placeholder={`${lang === 'fr' ? 'Montant' : 'Amount'} (min ${Math.round(startupSelected.budget * 0.1)})`}
                      keyboardType="numeric"
                      placeholderTextColor="#a0aec0"
                      value={montantSaisi}
                      onChangeText={setMontantSaisi}
                    />
                    <Text style={styles.inputDevise}>MAD</Text>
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
                    {t('investSuccess').replace('{name}', startupSelected.nom)}
                  </Text>
                  <Text style={styles.successPortfolioTxt}>
                    {t('investAdded')}
                  </Text>
                  <TouchableOpacity
                    style={styles.successFermerBtn}
                    onPress={() => setModalInvestirVisible(false)}
                  >
                    <Text style={styles.successFermerTxt}>{t('close')}</Text>
                  </TouchableOpacity>
                </View>
              )}
            </View>
          )}
        </View>
      </Modal>

      <ScrollView showsVerticalScrollIndicator={false}>
        {/* ── HEADER ── */}
        <View style={styles.header}>
          <View style={styles.headerTop}>
            <View>
              <Text style={styles.headerSub}>{t('welcomeInvestor')}</Text>
              <Text style={styles.headerTitle}>{t('whereToInvest')}</Text>
            </View>
            <TouchableOpacity style={styles.notifBtn} onPress={ouvrirNotifications}>
              <Ionicons name="notifications" size={22} color="#fff" />
              {nonLuCount > 0 && (
                <View style={styles.notifBadge}>
                  <Text style={styles.notifBadgeTxt}>{nonLuCount}</Text>
                </View>
              )}
            </TouchableOpacity>
          </View>

          {/* Barre de recherche */}
          <View style={styles.searchRow}>
            <View style={styles.searchBox}>
              <Ionicons name="search" size={18} color="#a0aec0" style={{ marginRight: 8 }} />
              <TextInput
                style={styles.searchInput}
                placeholder={t('searchPlaceholder')}
                placeholderTextColor="#a0aec0"
                value={recherche}
                onChangeText={setRecherche}
              />
              {recherche.length > 0 && (
                <TouchableOpacity onPress={() => setRecherche('')}>
                  <Ionicons name="close-circle" size={18} color="#a0aec0" />
                </TouchableOpacity>
              )}
            </View>
            <TouchableOpacity style={styles.filterBtn}>
              <Ionicons name="options" size={20} color="#fff" />
            </TouchableOpacity>
          </View>
        </View>

        {/* ── STATS RAPIDES ── */}
        <View style={styles.statsRow}>
          <View style={styles.statCard}>
            <Ionicons name="business" size={20} color="#2563eb" />
            <Text style={styles.statNum}>{startups.length}</Text>
            <Text style={styles.statLabel}>{t('startups')}</Text>
          </View>
          <View style={styles.statCard}>
            <Ionicons name="star" size={20} color="#d69e2e" />
            <Text style={styles.statNum}>{topPicks.length}</Text>
            <Text style={styles.statLabel}>{t('topPicks')}</Text>
          </View>
          <View style={styles.statCard}>
            <Ionicons name="pricetag" size={20} color="#1D9E75" />
            <Text style={styles.statNum}>{SECTEURS.length - 1}</Text>
            <Text style={styles.statLabel}>{t('secteurs')}</Text>
          </View>
        </View>

        {/* ── FILTRES SECTEUR ── */}
        <View style={styles.section}>
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            <View style={styles.filtresRow}>
              {SECTEURS.map(s => {
                const isAll = s === 'Tous';
                const label = isAll ? t('all') : s;
                return (
                  <TouchableOpacity
                    key={s}
                    style={[styles.pill, secteurActif === s && styles.pillActif]}
                    onPress={() => setSecteurActif(s)}
                  >
                    <Text style={[styles.pillTxt, secteurActif === s && styles.pillTxtActif]}>
                      {label}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>
          </ScrollView>
        </View>

        {/* ── TOP PICKS ── */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>{t('topPicks')}</Text>
            <Text style={styles.sectionSub}>{t('recentStartups')}</Text>
          </View>
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            <View style={{ flexDirection: 'row', gap: 14 }}>
              {topPicks.map(s => (
                <TouchableOpacity
                  key={s.id}
                  style={styles.cardH}
                  onPress={() => router.push(`/startup/${s.id}`)}
                >
                  <View style={styles.cardImg}>
                    <Ionicons name="rocket" size={32} color="#2563eb" />
                  </View>
                  <View style={styles.badge}>
                    <Text style={styles.badgeTxt}>{s.secteur}</Text>
                  </View>
                  <Text style={styles.cardNom}>{s.nom}</Text>
                  <View style={styles.villeRow}>
                    <Ionicons name="location" size={12} color="#718096" />
                    <Text style={styles.cardVille}>{s.ville}</Text>
                  </View>
                  <View style={styles.cardBottom}>
                    <View style={styles.scoreRow}>
                      <Ionicons name="star" size={12} color="#d69e2e" />
                      <Text style={styles.scoreTxt}> {s.score}/100</Text>
                    </View>
                    <View style={styles.budgetBadge}>
                      <Text style={styles.budgetTxt}>{(s.budget / 1000).toFixed(0)}k MAD</Text>
                    </View>
                  </View>
                </TouchableOpacity>
              ))}
            </View>
          </ScrollView>
        </View>

        {/* ── LISTE TOUTES LES STARTUPS (FLUX STYLE INSTAGRAM) ── */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>{t('allStartups')}</Text>
            <Text style={styles.sectionSub}>{t('sortedByAi')}</Text>
          </View>

          {startupsFiltrees.length === 0 && (
            <View style={styles.emptyState}>
              <Ionicons name="search" size={40} color="#a0aec0" />
              <Text style={styles.emptyTxt}>{t('noProject')}</Text>
            </View>
          )}

          {startupsFiltrees.map(s => {
            const isLiked = store.isStartupLiked(s.id);
            const likesCount = (s.score * 3) + (parseInt(s.id) * 7) + (isLiked ? 1 : 0);

            return (
              <View key={s.id} style={styles.instaPost}>
                {/* Header du Post */}
                <View style={styles.postHeader}>
                  <View style={styles.postHeaderUser}>
                    <View style={styles.postAvatar}>
                      <Ionicons name="business" size={18} color="#fff" />
                    </View>
                    <View>
                      <Text style={styles.postHeaderNom}>{s.nom}</Text>
                      <Text style={styles.postHeaderLoc}>{s.ville} · {s.secteur}</Text>
                    </View>
                  </View>
                  <View style={styles.postHeaderBadge}>
                    <Ionicons name="sparkles" size={11} color="#d69e2e" />
                    <Text style={styles.postHeaderBadgeTxt}> IA {s.score}</Text>
                  </View>
                </View>

                {/* Contenu visuel central ("Photo") */}
                <TouchableOpacity 
                  activeOpacity={0.9} 
                  style={styles.postMedia}
                  onPress={() => router.push(`/startup/${s.id}`)}
                >
                  <View style={styles.gradientBg}>
                    <Ionicons name="rocket-outline" size={80} color="rgba(255,255,255,0.12)" style={styles.floatingBgIcon} />
                    <Text style={styles.mediaProjectName}>{s.nom}</Text>
                    <Text style={styles.mediaProjectSecteur}>{s.secteur.toUpperCase()}</Text>
                    
                    {/* Badge sticker de score */}
                    <View style={styles.scoreSticker}>
                      <Text style={styles.scoreStickerVal}>{s.score}</Text>
                      <Text style={styles.scoreStickerLbl}>SCORE IA</Text>
                    </View>
                  </View>
                </TouchableOpacity>

                {/* Barre d'Actions */}
                <View style={styles.postActions}>
                  <View style={styles.postActionsLeft}>
                    <TouchableOpacity style={styles.postActionBtn} onPress={() => store.toggleLikeStartup(s.id)}>
                      <Ionicons 
                        name={isLiked ? "heart" : "heart-outline"} 
                        size={24} 
                        color={isLiked ? "#e53e3e" : "#1a202c"} 
                      />
                    </TouchableOpacity>
                    <TouchableOpacity style={styles.postActionBtn} onPress={() => {
                      store.createNewConversation(s.id, s.nom, s.secteur);
                      router.push('/messagerie');
                    }}>
                      <Ionicons name="chatbubble-outline" size={22} color="#1a202c" />
                    </TouchableOpacity>
                    <TouchableOpacity style={styles.postActionBtn} onPress={() => openModalInvestir(s)}>
                      <Ionicons name="cash-outline" size={24} color="#1a202c" />
                    </TouchableOpacity>
                  </View>
                  <TouchableOpacity style={styles.postActionBtn}>
                    <Ionicons name="bookmark-outline" size={22} color="#1a202c" />
                  </TouchableOpacity>
                </View>

                {/* Compteur de likes/intérêts */}
                <Text style={styles.postLikes}>
                  {t('likedBy').replace('{count}', likesCount.toString())}
                </Text>

                {/* Légende / Description */}
                <View style={styles.postCaption}>
                  <Text style={styles.postCaptionTxt}>
                    <Text style={styles.postCaptionBold}>{s.nom} </Text>
                    {s.description}
                  </Text>
                </View>

                {/* Badges de métriques */}
                <View style={styles.postTagsRow}>
                  <Text style={styles.postTag}>{s.stade}</Text>
                  <Text style={styles.postTag}>{s.equipe} {t('members')}</Text>
                  <Text style={styles.postTag}>{t('minTicket')}: {Math.round(s.budget * 0.1 / 1000)}k MAD</Text>
                </View>

                {/* Lien audit IA */}
                <TouchableOpacity onPress={() => router.push(`/startup/${s.id}`)}>
                  <Text style={styles.viewAuditLink}>{t('viewAiAudit')}</Text>
                </TouchableOpacity>
              </View>
            );
          })}
        </View>

        <View style={{ height: 20 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const BLEU = '#1a3c6e';
const BLEU_CLAIR = '#2563eb';

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8fafc',
  },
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
  headerSub: {
    color: '#90cdf4',
    fontSize: 14,
    marginBottom: 4,
  },
  headerTitle: {
    color: '#fff',
    fontSize: 24,
    fontWeight: '700',
    lineHeight: 30,
  },
  notifBtn: {
    backgroundColor: 'rgba(255,255,255,0.15)',
    padding: 10,
    borderRadius: 14,
    position: 'relative',
  },
  notifBadge: {
    position: 'absolute',
    top: -4,
    right: -4,
    backgroundColor: '#e53e3e',
    borderRadius: 9,
    width: 18,
    height: 18,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1.5,
    borderColor: BLEU,
  },
  notifBadgeTxt: {
    color: '#fff',
    fontSize: 9,
    fontWeight: '800',
  },

  // Search
  searchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  searchBox: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    borderRadius: 14,
    paddingHorizontal: 14,
    height: 46,
  },
  searchInput: {
    flex: 1,
    fontSize: 14,
    color: '#1a202c',
  },
  filterBtn: {
    backgroundColor: BLEU_CLAIR,
    width: 46,
    height: 46,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },

  // Stats
  statsRow: {
    flexDirection: 'row',
    paddingHorizontal: 20,
    marginTop: 20,
    gap: 12,
  },
  statCard: {
    flex: 1,
    backgroundColor: '#fff',
    borderRadius: 14,
    padding: 12,
    alignItems: 'center',
    gap: 4,
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  statNum: {
    fontSize: 16,
    fontWeight: '700',
    color: '#1a202c',
  },
  statLabel: {
    fontSize: 11,
    color: '#718096',
    fontWeight: '500',
  },

  // Section
  section: {
    paddingHorizontal: 16,
    marginTop: 24,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'baseline',
    marginBottom: 14,
    paddingHorizontal: 4,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#1a202c',
  },
  sectionSub: {
    fontSize: 12,
    color: '#718096',
  },

  // Filtres
  filtresRow: {
    flexDirection: 'row',
    gap: 8,
  },
  pill: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  pillActif: {
    backgroundColor: BLEU_CLAIR,
    borderColor: BLEU_CLAIR,
  },
  pillTxt: {
    fontSize: 13,
    color: '#4a5568',
    fontWeight: '500',
  },
  pillTxtActif: {
    color: '#fff',
  },

  // Card horizontale
  cardH: {
    backgroundColor: '#fff',
    borderRadius: 18,
    padding: 14,
    width: 165,
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  cardImg: {
    backgroundColor: '#ebf4ff',
    height: 90,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 10,
  },
  badge: {
    backgroundColor: '#ebf4ff',
    alignSelf: 'flex-start',
    borderRadius: 6,
    paddingHorizontal: 8,
    paddingVertical: 3,
    marginBottom: 6,
  },
  badgeTxt: {
    fontSize: 11,
    color: BLEU_CLAIR,
    fontWeight: '600',
  },
  cardNom: {
    fontSize: 14,
    fontWeight: '700',
    color: '#1a202c',
    marginBottom: 4,
  },
  villeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  cardVille: {
    fontSize: 12,
    color: '#718096',
    marginLeft: 2,
  },
  cardBottom: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  scoreRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  scoreTxt: {
    fontSize: 12,
    color: '#d69e2e',
    fontWeight: '600',
  },
  budgetBadge: {
    backgroundColor: BLEU_CLAIR,
    borderRadius: 8,
    paddingHorizontal: 8,
    paddingVertical: 3,
  },
  budgetTxt: {
    fontSize: 11,
    color: '#fff',
    fontWeight: '700',
  },

  // Empty state
  emptyState: {
    alignItems: 'center',
    paddingVertical: 40,
    gap: 12,
  },
  emptyTxt: {
    fontSize: 14,
    color: '#a0aec0',
  },

  // ── DESIGN POST INSTAGRAM ──
  instaPost: {
    backgroundColor: '#fff',
    borderRadius: 18,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    overflow: 'hidden',
    paddingBottom: 16,
  },
  postHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderBottomWidth: 0.5,
    borderBottomColor: '#f1f5f9',
  },
  postHeaderUser: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  postAvatar: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: BLEU,
    alignItems: 'center',
    justifyContent: 'center',
  },
  postHeaderNom: {
    fontSize: 14,
    fontWeight: '700',
    color: '#1a202c',
  },
  postHeaderLoc: {
    fontSize: 11,
    color: '#718096',
  },
  postHeaderBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fefcbf',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 12,
  },
  postHeaderBadgeTxt: {
    color: '#744210',
    fontSize: 10,
    fontWeight: '700',
  },
  postMedia: {
    width: '100%',
    aspectRatio: 1.5,
    backgroundColor: BLEU,
  },
  gradientBg: {
    flex: 1,
    backgroundColor: BLEU,
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
    padding: 20,
  },
  floatingBgIcon: {
    position: 'absolute',
    bottom: 10,
    right: 15,
  },
  mediaProjectName: {
    fontSize: 26,
    fontWeight: '800',
    color: '#fff',
    textAlign: 'center',
    letterSpacing: 0.5,
  },
  mediaProjectSecteur: {
    fontSize: 12,
    fontWeight: '700',
    color: '#90cdf4',
    marginTop: 6,
    letterSpacing: 2,
  },
  scoreSticker: {
    position: 'absolute',
    top: 15,
    right: 15,
    backgroundColor: '#d69e2e',
    width: 50,
    height: 50,
    borderRadius: 25,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: '#fff',
    shadowColor: '#000',
    shadowOpacity: 0.15,
    shadowRadius: 4,
    elevation: 4,
  },
  scoreStickerVal: {
    fontSize: 15,
    fontWeight: '800',
    color: '#fff',
    lineHeight: 16,
  },
  scoreStickerLbl: {
    fontSize: 7,
    fontWeight: '900',
    color: '#fff',
  },
  postActions: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 12,
    paddingTop: 10,
  },
  postActionsLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  postActionBtn: {
    padding: 6,
  },
  postLikes: {
    fontSize: 13,
    fontWeight: '700',
    color: '#1a202c',
    paddingHorizontal: 14,
    marginTop: 6,
  },
  postCaption: {
    paddingHorizontal: 14,
    marginTop: 4,
  },
  postCaptionTxt: {
    fontSize: 13,
    color: '#2d3748',
    lineHeight: 18,
  },
  postCaptionBold: {
    fontWeight: '700',
    color: '#1a202c',
  },
  postTagsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    paddingHorizontal: 14,
    marginTop: 10,
  },
  postTag: {
    fontSize: 11,
    fontWeight: '600',
    color: BLEU_CLAIR,
    backgroundColor: '#eff6ff',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 8,
  },
  viewAuditLink: {
    fontSize: 12,
    color: '#718096',
    fontWeight: '600',
    paddingHorizontal: 14,
    marginTop: 10,
  },

  // ── STYLES POUR LES MODALS ──
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'flex-end',
  },
  notifContainer: {
    backgroundColor: '#fff',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    height: '65%',
    paddingBottom: 20,
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#edf2f7',
  },
  notifHeaderTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#1a202c',
  },
  notifScroll: {
    flex: 1,
    paddingHorizontal: 20,
  },
  emptyNotifs: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 60,
    gap: 12,
  },
  emptyNotifsTxt: {
    color: '#718096',
    fontSize: 14,
    fontWeight: '500',
  },
  notifItem: {
    flexDirection: 'row',
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: '#f7fafc',
    alignItems: 'center',
    gap: 12,
  },
  notifUnread: {
    backgroundColor: '#f8fafc',
  },
  notifIconContainer: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: BLEU_CLAIR,
    alignItems: 'center',
    justifyContent: 'center',
  },
  notifText: {
    fontSize: 13,
    color: '#2d3748',
    fontWeight: '500',
    lineHeight: 18,
  },
  notifDate: {
    fontSize: 11,
    color: '#a0aec0',
    marginTop: 4,
  },
  clearNotifsBtn: {
    marginHorizontal: 20,
    marginTop: 10,
    backgroundColor: '#fee2e2',
    paddingVertical: 12,
    borderRadius: 12,
    alignItems: 'center',
  },
  clearNotifsBtnTxt: {
    color: '#ef4444',
    fontWeight: '700',
    fontSize: 14,
  },

  // Modal Investir
  investModalContainer: {
    backgroundColor: '#fff',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingBottom: 30,
  },
  modalBody: {
    padding: 20,
  },
  modalStartupNom: {
    fontSize: 20,
    fontWeight: '800',
    color: BLEU,
    marginBottom: 8,
  },
  modalInfoTxt: {
    fontSize: 13,
    color: '#718096',
    lineHeight: 18,
    marginBottom: 20,
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f7fafc',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    paddingHorizontal: 16,
    height: 52,
    marginBottom: 20,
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
    color: '#a0aec0',
  },
  validerInvestBtn: {
    backgroundColor: BLEU_CLAIR,
    height: 50,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: BLEU_CLAIR,
    shadowOpacity: 0.2,
    shadowRadius: 6,
    elevation: 3,
  },
  validerInvestBtnTxt: {
    color: '#fff',
    fontSize: 15,
    fontWeight: '700',
  },

  // Success screen in modal
  successContainer: {
    alignItems: 'center',
    padding: 30,
  },
  successCircle: {
    width: 70,
    height: 70,
    borderRadius: 35,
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
    fontSize: 14,
    color: '#4a5568',
    textAlign: 'center',
    lineHeight: 20,
    marginBottom: 8,
  },
  successPortfolioTxt: {
    fontSize: 12,
    color: '#718096',
    textAlign: 'center',
    marginBottom: 24,
  },
  successFermerBtn: {
    backgroundColor: '#edf2f7',
    paddingHorizontal: 30,
    paddingVertical: 12,
    borderRadius: 10,
    width: '100%',
    alignItems: 'center',
  },
  successFermerTxt: {
    color: '#4a5568',
    fontWeight: '700',
  },
});