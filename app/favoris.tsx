import { useState, useEffect } from 'react';
import {
  View, Text, ScrollView, TouchableOpacity,
  StyleSheet, SafeAreaView,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import store, { Startup, Investment } from '../constants/store';
import { translations } from '../constants/translations';

const BLEU = '#1a3c6e';
const BLEU_CLAIR = '#2563eb';

export default function Favoris() {
  const [portfolio, setPortfolio] = useState<Investment[]>([]);
  const [startups, setStartups] = useState<Startup[]>([]);
  const router = useRouter();

  // États pour la Traduction
  const [lang, setLang] = useState(store.getLanguage());
  const [hideCapital, setHideCapital] = useState(store.getHideCapital());

  // Souscrire au store pour actualiser les données
  useEffect(() => {
    const charger = () => {
      setPortfolio(store.getPortfolio());
      setStartups(store.getStartups());
      setLang(store.getLanguage());
      setHideCapital(store.getHideCapital());
    };
    charger();
    return store.subscribe(charger);
  }, []);

  const t = (key: keyof typeof translations['fr']) => {
    return translations[lang][key] || translations['fr'][key] || String(key);
  };

  const totalInvesti = portfolio.reduce((acc, p) => acc + p.montant, 0);
  const rendementMoyen = portfolio.length > 0
    ? portfolio.reduce((acc, p) => acc + p.rendement, 0) / portfolio.length
    : 0;

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false}>

        {/* HEADER */}
        <View style={styles.header}>
          <View style={styles.headerTop}>
            <View>
              <Text style={styles.headerSub}>{lang === 'fr' ? 'Votre portefeuille 💰' : 'Your portfolio 💰'}</Text>
              <Text style={styles.headerTitle}>{t('capital')}</Text>
            </View>
            <TouchableOpacity style={styles.addBtn}>
              <Ionicons name="add" size={22} color="#fff" />
            </TouchableOpacity>
          </View>

          {/* Carte total */}
          <View style={styles.totalCard}>
            <Text style={styles.totalLabel}>{t('totalCapital')}</Text>
            <Text style={styles.totalMontant}>
              {hideCapital ? '•••••• MAD' : `${totalInvesti.toLocaleString()} MAD`}
            </Text>
            <View style={styles.rendRow}>
              <Ionicons
                name={rendementMoyen >= 0 ? 'trending-up' : 'trending-down'}
                size={16}
                color={rendementMoyen >= 0 ? '#68d391' : '#fc8181'}
              />
              <Text style={[
                styles.rendTxt,
                { color: rendementMoyen >= 0 ? '#68d391' : '#fc8181' }
              ]}>
                {rendementMoyen >= 0 ? '+' : ''}{rendementMoyen.toFixed(1)}% {lang === 'fr' ? 'rendement moyen' : 'average return'}
              </Text>
            </View>
          </View>
        </View>

        {/* STATS */}
        <View style={styles.statsRow}>
          <View style={styles.statCard}>
            <Ionicons name="briefcase" size={20} color={BLEU_CLAIR} />
            <Text style={styles.statNum}>{portfolio.length}</Text>
            <Text style={styles.statLabel}>Positions</Text>
          </View>
          <View style={styles.statCard}>
            <Ionicons name="checkmark-circle" size={20} color="#1D9E75" />
            <Text style={styles.statNum}>{portfolio.filter(p => p.statut === 'Actif').length}</Text>
            <Text style={styles.statLabel}>{lang === 'fr' ? 'Actifs' : 'Active'}</Text>
          </View>
          <View style={styles.statCard}>
            <Ionicons name="time" size={20} color="#d69e2e" />
            <Text style={styles.statNum}>{portfolio.filter(p => p.statut === 'En attente').length}</Text>
            <Text style={styles.statLabel}>{lang === 'fr' ? 'En attente' : 'Pending'}</Text>
          </View>
        </View>

        {/* PORTFOLIO */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>{t('myInvestments')}</Text>
            <Text style={styles.sectionSub}>{lang === 'fr' ? 'Actifs' : 'Active'}</Text>
          </View>

          {portfolio.length === 0 ? (
            <View style={styles.emptyState}>
              <Ionicons name="briefcase-outline" size={40} color="#a0aec0" />
              <Text style={styles.emptyTxt}>{t('noInvestments')}</Text>
            </View>
          ) : (
            portfolio.map(p => {
              const startup = startups.find(s => s.id === p.id);
              if (!startup) return null;
              const translatedStatut = p.statut === 'Actif' 
                ? (lang === 'fr' ? 'Actif' : 'Active') 
                : (lang === 'fr' ? 'En attente' : 'Pending');
              
              return (
                <TouchableOpacity
                  key={p.id}
                  style={styles.invCard}
                  onPress={() => router.push(`/startup/${p.id}`)}
                >
                  <View style={styles.avatar}>
                    <Ionicons name="business" size={24} color={BLEU_CLAIR} />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.invNom}>{startup.nom}</Text>
                    <Text style={styles.invSecteur}>{startup.secteur} · {startup.ville}</Text>
                    <View style={styles.invRow}>
                      <Text style={styles.invMontant}>
                        {hideCapital ? '••••••' : p.montant.toLocaleString()} MAD
                      </Text>
                      <View style={[
                        styles.statutBadge,
                        p.statut === 'Actif' ? styles.statutActif : styles.statutAttente
                      ]}>
                        <Text style={[
                          styles.statutTxt,
                          { color: p.statut === 'Actif' ? '#276749' : '#744210' }
                        ]}>{translatedStatut}</Text>
                      </View>
                    </View>
                  </View>
                  <View style={styles.rendBadge}>
                    <Ionicons
                      name={p.rendement >= 0 ? 'arrow-up' : 'arrow-down'}
                      size={12}
                      color={p.rendement >= 0 ? '#276749' : '#c53030'}
                    />
                    <Text style={[
                      styles.rendNum,
                      { color: p.rendement >= 0 ? '#276749' : '#c53030' }
                    ]}>
                      {p.rendement >= 0 ? '+' : ''}{p.rendement}%
                    </Text>
                  </View>
                </TouchableOpacity>
              );
            })
          )}
        </View>

        {/* OPPORTUNITÉS */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>{lang === 'fr' ? 'Opportunités' : 'Opportunities'}</Text>
            <Text style={styles.sectionSub}>{lang === 'fr' ? 'Recommandées' : 'Recommended'}</Text>
          </View>
          {startups.filter(s => !portfolio.find(p => p.id === s.id) && s.topPick).map(s => (
            <TouchableOpacity
              key={s.id}
              style={styles.oppCard}
              onPress={() => router.push(`/startup/${s.id}`)}
            >
              <View style={styles.avatar}>
                <Ionicons name="rocket" size={24} color={BLEU_CLAIR} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.invNom}>{s.nom}</Text>
                <Text style={styles.invSecteur}>{s.secteur} · {s.ville}</Text>
                <Text style={styles.oppBudget}>
                  {t('minTicket')}: {(s.budget * 0.1 / 1000).toFixed(0)}k MAD
                </Text>
              </View>
              <View style={styles.scoreBadge}>
                <Text style={styles.scoreNum}>{s.score}</Text>
                <Text style={styles.scoreSub}>/100</Text>
              </View>
            </TouchableOpacity>
          ))}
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
  headerTitle: { color: '#fff', fontSize: 24, fontWeight: '700' },
  addBtn: {
    backgroundColor: 'rgba(255,255,255,0.15)',
    padding: 10, borderRadius: 14,
  },
  totalCard: {
    backgroundColor: 'rgba(255,255,255,0.1)',
    borderRadius: 18,
    padding: 20,
  },
  totalLabel: { color: '#90cdf4', fontSize: 13, marginBottom: 6 },
  totalMontant: { color: '#fff', fontSize: 28, fontWeight: '800', marginBottom: 8 },
  rendRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  rendTxt: { fontSize: 13, fontWeight: '600' },
  statsRow: {
    flexDirection: 'row',
    paddingHorizontal: 20,
    marginTop: 20, gap: 12,
  },
  statCard: {
    flex: 1, backgroundColor: '#fff',
    borderRadius: 14, padding: 12,
    alignItems: 'center', gap: 4,
    borderWidth: 1, borderColor: '#e2e8f0',
  },
  statNum: { fontSize: 18, fontWeight: '700', color: '#1a202c' },
  statLabel: { fontSize: 11, color: '#718096' },
  section: { paddingHorizontal: 20, marginTop: 24 },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'baseline',
    marginBottom: 14,
  },
  sectionTitle: { fontSize: 18, fontWeight: '700', color: '#1a202c' },
  sectionSub: { fontSize: 12, color: '#718096' },
  invCard: {
    backgroundColor: '#fff',
    borderRadius: 16, padding: 14,
    marginBottom: 12,
    flexDirection: 'row',
    alignItems: 'center', gap: 12,
    borderWidth: 1, borderColor: '#e2e8f0',
    shadowColor: '#000', shadowOpacity: 0.05,
    shadowRadius: 6, elevation: 2,
  },
  oppCard: {
    backgroundColor: '#fff',
    borderRadius: 16, padding: 14,
    marginBottom: 12,
    flexDirection: 'row',
    alignItems: 'center', gap: 12,
    borderWidth: 1, borderColor: '#e2e8f0',
    shadowColor: '#000', shadowOpacity: 0.05,
    shadowRadius: 6, elevation: 2,
    borderLeftWidth: 3, borderLeftColor: BLEU_CLAIR,
  },
  avatar: {
    width: 50, height: 50,
    backgroundColor: '#ebf4ff',
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  invNom: { fontSize: 14, fontWeight: '700', color: '#1a202c', marginBottom: 2 },
  invSecteur: { fontSize: 12, color: '#718096', marginBottom: 6 },
  invRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  invMontant: { fontSize: 13, fontWeight: '700', color: '#1a202c' },
  statutBadge: {
    borderRadius: 6, paddingHorizontal: 8, paddingVertical: 2,
  },
  statutActif: { backgroundColor: '#c6f6d5' },
  statutAttente: { backgroundColor: '#fefcbf' },
  statutTxt: { fontSize: 10, fontWeight: '600' },
  rendBadge: { alignItems: 'center', gap: 2 },
  rendNum: { fontSize: 13, fontWeight: '800' },
  oppBudget: { fontSize: 12, color: BLEU_CLAIR, fontWeight: '600' },
  scoreBadge: {
    backgroundColor: '#c6f6d5',
    borderRadius: 12, padding: 8,
    alignItems: 'center',
  },
  scoreNum: { fontSize: 16, fontWeight: '800', color: '#276749' },
  scoreSub: { fontSize: 10, color: '#718096' },
  emptyState: { alignItems: 'center', paddingVertical: 40, gap: 12 },
  emptyTxt: { fontSize: 14, color: '#a0aec0', textAlign: 'center', paddingHorizontal: 20 },
});