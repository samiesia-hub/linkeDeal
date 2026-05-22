// app/explorer.tsx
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
import store, { Startup } from '../constants/store';
import { translations } from '../constants/translations';

const BLEU = '#1a3c6e';
const BLEU_CLAIR = '#2563eb';

export default function Explorer() {
  const [startups, setStartups] = useState<Startup[]>([]);
  const [recherche, setRecherche] = useState('');
  const [secteurActif, setSecteurActif] = useState('Tous');
  const [vueGrille, setVueGrille] = useState(false);
  const router = useRouter();

  // États pour la Traduction
  const [lang, setLang] = useState(store.getLanguage());

  // États pour l'Investissement Rapide depuis le Flux
  const [modalInvestirVisible, setModalInvestirVisible] = useState(false);
  const [startupSelected, setStartupSelected] = useState<Startup | null>(null);
  const [montantSaisi, setMontantSaisi] = useState('');
  const [investiAvecSucces, setInvestiAvecSucces] = useState(false);

  // Souscrire au store pour actualiser la liste des startups et la langue
  useEffect(() => {
    const charger = () => {
      setStartups(store.getStartups());
      setLang(store.getLanguage());
    };
    charger();
    return store.subscribe(charger);
  }, []);

  const t = (key: keyof typeof translations['fr']) => {
    return translations[lang][key] || translations['fr'][key] || String(key);
  };

  const startupsFiltrees = startups.filter(s => {
    const matchRecherche = s.nom.toLowerCase().includes(recherche.toLowerCase()) ||
      s.description.toLowerCase().includes(recherche.toLowerCase());
    const matchSecteur = secteurActif === 'Tous' || s.secteur === secteurActif;
    return matchRecherche && matchSecteur;
  }).sort((a, b) => b.score - a.score);

  const stadesCounts = startups.reduce((acc, s) => {
    acc[s.stade] = (acc[s.stade] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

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
              <Text style={styles.headerSub}>{lang === 'fr' ? 'Découvrez 👀' : 'Discover 👀'}</Text>
              <Text style={styles.headerTitle}>
                {lang === 'fr' ? 'Explorer les\nProjets' : 'Explore\nProjects'}
              </Text>
            </View>
            <TouchableOpacity
              style={styles.vueBtn}
              onPress={() => setVueGrille(!vueGrille)}
            >
              <Ionicons
                name={vueGrille ? 'list' : 'grid'}
                size={20}
                color="#fff"
              />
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

        {/* ── STATS STADES ── */}
        <View style={styles.statsRow}>
          {Object.entries(stadesCounts).map(([stade, count]) => (
            <View key={stade} style={styles.statCard}>
              <Text style={styles.statNum}>{count}</Text>
              <Text style={styles.statLabel}>{stade}</Text>
            </View>
          ))}
          <View style={styles.statCard}>
            <Text style={styles.statNum}>{startups.length}</Text>
            <Text style={styles.statLabel}>Total</Text>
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

        {/* ── RÉSULTATS ── */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>
              {lang === 'fr'
                ? `${startupsFiltrees.length} projet${startupsFiltrees.length > 1 ? 's' : ''}`
                : `${startupsFiltrees.length} project${startupsFiltrees.length > 1 ? 's' : ''}`}
            </Text>
            <Text style={styles.sectionSub}>{t('sortedByAi')}</Text>
          </View>

          {startupsFiltrees.length === 0 && (
            <View style={styles.emptyState}>
              <Ionicons name="search" size={40} color="#a0aec0" />
              <Text style={styles.emptyTxt}>{t('noProject')}</Text>
            </View>
          )}

          {/* VUE GRILLE */}
          {vueGrille ? (
            <View style={styles.grille}>
              {startupsFiltrees.map(s => (
                <TouchableOpacity
                  key={s.id}
                  style={styles.cardGrille}
                  onPress={() => router.push(`/startup/${s.id}`)}
                >
                  <View style={styles.cardGrilleImg}>
                    <Ionicons name="rocket" size={28} color={BLEU_CLAIR} />
                  </View>
                  <View style={[
                    styles.scoreBadgeGrille,
                    s.score >= 85 ? styles.scoreTop :
                    s.score >= 75 ? styles.scoreHaut :
                    styles.scoreMoyen
                  ]}>
                    <Text style={styles.scoreGrilleTxt}>{s.score}</Text>
                  </View>
                  <Text style={styles.cardGrilleNom} numberOfLines={1}>{s.nom}</Text>
                  <Text style={styles.cardGrilleSecteur}>{s.secteur}</Text>
                  <View style={styles.cardGrilleBottom}>
                    <Text style={styles.cardGrilleVille}>
                      <Ionicons name="location" size={10} color="#718096" /> {s.ville}
                    </Text>
                    <Text style={styles.cardGrilleBudget}>
                      {(s.budget / 1000).toFixed(0)}k
                    </Text>
                  </View>
                </TouchableOpacity>
              ))}
            </View>
          ) : (
            /* VUE LISTE (FLUX STYLE INSTAGRAM) */
            startupsFiltrees.map(s => {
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
              )
            })
          )}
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
  headerTitle: { color: '#fff', fontSize: 24, fontWeight: '700', lineHeight: 30 },
  vueBtn: {
    backgroundColor: 'rgba(255,255,255,0.15)',
    padding: 10,
    borderRadius: 14,
  },

  searchRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  searchBox: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    borderRadius: 14,
    paddingHorizontal: 14,
    height: 46,
  },
  searchInput: { flex: 1, fontSize: 14, color: '#1a202c' },
  filterBtn: {
    backgroundColor: BLEU_CLAIR,
    width: 46, height: 46,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },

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
  statNum: { fontSize: 16, fontWeight: '700', color: '#1a202c' },
  statLabel: { fontSize: 11, color: '#718096', fontWeight: '500' },

  section: { paddingHorizontal: 16, marginTop: 24 },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'baseline',
    marginBottom: 14,
    paddingHorizontal: 4,
  },
  sectionTitle: { fontSize: 18, fontWeight: '700', color: '#1a202c' },
  sectionSub: { fontSize: 12, color: '#718096' },

  filtresRow: { flexDirection: 'row', gap: 8 },
  pill: {
    paddingHorizontal: 16, paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: '#fff',
    borderWidth: 1, borderColor: '#e2e8f0',
  },
  pillActif: { backgroundColor: BLEU_CLAIR, borderColor: BLEU_CLAIR },
  pillTxt: { fontSize: 13, color: '#4a5568', fontWeight: '500' },
  pillTxtActif: { color: '#fff' },

  // Vue grille
  grille: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  cardGrille: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 12,
    width: '48%',
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  cardGrilleImg: {
    backgroundColor: '#ebf4ff',
    height: 70,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
  },
  scoreBadgeGrille: {
    position: 'absolute',
    top: 8, right: 8,
    width: 32, height: 32,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  scoreGrilleTxt: { fontSize: 12, fontWeight: '800', color: '#744210' },
  cardGrilleNom: { fontSize: 13, fontWeight: '700', color: '#1a202c', marginBottom: 2 },
  cardGrilleSecteur: {
    fontSize: 11, color: BLEU_CLAIR,
    backgroundColor: '#ebf4ff',
    alignSelf: 'flex-start',
    paddingHorizontal: 6, paddingVertical: 2,
    borderRadius: 4, fontWeight: '600',
    marginBottom: 8,
  },
  cardGrilleBottom: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  cardGrilleVille: { fontSize: 10, color: '#718096' },
  cardGrilleBudget: {
    fontSize: 11, fontWeight: '700',
    color: '#fff',
    backgroundColor: BLEU_CLAIR,
    paddingHorizontal: 6, paddingVertical: 2,
    borderRadius: 6,
  },

  scoreTop: { backgroundColor: '#c6f6d5' },
  scoreHaut: { backgroundColor: '#fefcbf' },
  scoreMoyen: { backgroundColor: '#fed7d7' },

  emptyState: { alignItems: 'center', paddingVertical: 40, gap: 12 },
  emptyTxt: { fontSize: 14, color: '#a0aec0' },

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
    marginTop: 8,
  },
  postTag: {
    fontSize: 11,
    color: BLEU,
    backgroundColor: '#f1f5f9',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
    fontWeight: '600',
  },
  viewAuditLink: {
    fontSize: 13,
    fontWeight: '600',
    color: BLEU_CLAIR,
    paddingHorizontal: 14,
    marginTop: 10,
  },

  // Modal Investir
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  investModalContainer: {
    backgroundColor: '#fff',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 40,
    maxHeight: '80%',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingBottom: 15,
    borderBottomWidth: 1,
    borderBottomColor: '#f1f5f9',
    marginBottom: 20,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#1a202c',
  },
  modalBody: {
    gap: 16,
  },
  modalStartupNom: {
    fontSize: 20,
    fontWeight: '800',
    color: '#1a3c6e',
  },
  modalInfoTxt: {
    fontSize: 13,
    color: '#4a5568',
    lineHeight: 18,
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f8fafc',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    paddingHorizontal: 14,
    height: 52,
    marginTop: 10,
  },
  modalInput: {
    flex: 1,
    fontSize: 16,
    color: '#1a202c',
    fontWeight: '600',
  },
  inputDevise: {
    fontSize: 16,
    fontWeight: '700',
    color: '#718096',
  },
  validerInvestBtn: {
    backgroundColor: '#1a3c6e',
    borderRadius: 12,
    height: 50,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 15,
  },
  validerInvestBtnTxt: {
    color: '#fff',
    fontSize: 15,
    fontWeight: '700',
  },

  // Success screen
  successContainer: {
    alignItems: 'center',
    paddingVertical: 20,
    gap: 12,
  },
  successCircle: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: '#48bb78',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 10,
  },
  successTitle: {
    fontSize: 22,
    fontWeight: '800',
    color: '#2d3748',
  },
  successSub: {
    fontSize: 14,
    color: '#4a5568',
    textAlign: 'center',
    paddingHorizontal: 10,
  },
  successPortfolioTxt: {
    fontSize: 12,
    color: '#718096',
    textAlign: 'center',
    marginBottom: 15,
  },
  successFermerBtn: {
    backgroundColor: '#edf2f7',
    borderRadius: 12,
    height: 48,
    paddingHorizontal: 30,
    alignItems: 'center',
    justifyContent: 'center',
  },
  successFermerTxt: {
    color: '#4a5568',
    fontSize: 14,
    fontWeight: '700',
  },
});