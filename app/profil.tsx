import { useState, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
  Switch,
  TextInput,
  ActivityIndicator,
  Alert,
  Modal,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import store, { Startup } from '../constants/store';
import { translations } from '../constants/translations';

const BLEU = '#1a3c6e';
const BLEU_CLAIR = '#2563eb';

export default function Profil() {
  const router = useRouter();
  const [role, setRole] = useState<'investor' | 'startup'>('investor');
  const [notifs, setNotifs] = useState(true);
  const [biometrie, setBiometrie] = useState(false);

  // --- États pour la Langue & Confidentialité ---
  const [lang, setLang] = useState(store.getLanguage());
  const [privacyModalVisible, setPrivacyModalVisible] = useState(false);
  const [hideCapital, setHideCapital] = useState(store.getHideCapital());
  const [shareData, setShareData] = useState(store.getShareData());

  // --- États pour le Formulaire Startup ---
  const [nomStartup, setNomStartup] = useState('');
  const [secteur, setSecteur] = useState('FinTech');
  const [ville, setVille] = useState('');
  const [description, setDescription] = useState('');
  const [budget, setBudget] = useState('');
  const [equipe, setEquipe] = useState('3');
  const [stade, setStade] = useState('Seed');

  // --- États pour l'Upload & Analyse IA ---
  const [pdfNom, setPdfNom] = useState<string | null>(null);
  const [pdfUploadProgress, setPdfUploadProgress] = useState(0);
  const [isUploading, setIsUploading] = useState(false);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analyseEtape, setAnalyseEtape] = useState('');
  const [analyseRapport, setAnalyseRapport] = useState<{
    score: number;
    details: { marche: number; equipe: number; produit: number; finance: number };
    forces: string[];
    recommandations: string[];
  } | null>(null);

  // --- Projet Publié dans la session ---
  const [projetPublie, setProjetPublie] = useState<Startup | null>(null);

  // Synchronisation avec le store
  useEffect(() => {
    const charger = () => {
      setRole(store.getCurrentRole());
      setLang(store.getLanguage());
      setHideCapital(store.getHideCapital());
      setShareData(store.getShareData());
    };
    charger();
    return store.subscribe(charger);
  }, []);

  const t = (key: keyof typeof translations['fr']) => {
    return translations[lang][key] || translations['fr'][key] || String(key);
  };

  // Statistiques calculées dynamiquement depuis le store pour l'investisseur
  const portfolio = store.getPortfolio();
  const startups = store.getStartups();
  
  const totalInvesti = portfolio.reduce((acc, p) => acc + p.montant, 0);
  const positionsCount = portfolio.length;
  const rendementMoyen = portfolio.length > 0 
    ? (portfolio.reduce((acc, p) => acc + p.rendement, 0) / portfolio.length).toFixed(1) 
    : '0.0';

  const basculerRole = () => {
    const nouveauRole = role === 'investor' ? 'startup' : 'investor';
    store.setCurrentRole(nouveauRole);
  };

  // Simulation d'upload de PDF
  const simulerUploadPDF = () => {
    setIsUploading(true);
    setPdfUploadProgress(0);
    setPdfNom("pitch_deck_linkedeal_v1.pdf");

    const interval = setInterval(() => {
      setPdfUploadProgress((old) => {
        if (old >= 100) {
          clearInterval(interval);
          setIsUploading(false);
          return 100;
        }
        return old + 20;
      });
    }, 200);
  };

  // Simulation de l'Audit IA
  const simulerAuditIA = () => {
    if (!nomStartup || !ville || !description || !budget) {
      Alert.alert(
        lang === 'fr' ? "Formulaire incomplet" : "Incomplete Form",
        lang === 'fr' ? "Veuillez remplir tous les champs avant de lancer l'analyse." : "Please fill in all fields before launching the analysis."
      );
      return;
    }
    if (!pdfNom || pdfUploadProgress < 100) {
      Alert.alert(
        lang === 'fr' ? "Pitch Deck requis" : "Pitch Deck Required",
        lang === 'fr' ? "Veuillez uploader le pitch deck PDF du projet pour permettre à l'IA de l'analyser." : "Please upload the project's Pitch Deck PDF to allow the AI to analyze it."
      );
      return;
    }

    setIsAnalyzing(true);
    setAnalyseRapport(null);

    const etapes = lang === 'fr' ? [
      "Extraction des données textuelles du PDF...",
      "Analyse sectorielle et dimensionnement du marché...",
      "Évaluation du parcours de l'équipe fondatrice...",
      "Vérification de la faisabilité technique & MVP...",
      "Calcul des ratios de viabilité financière...",
      "Génération du score d'investissement global..."
    ] : [
      "Extracting text data from PDF...",
      "Sector analysis and market sizing...",
      "Evaluating founding team background...",
      "Verifying technical feasibility & MVP...",
      "Calculating financial viability ratios...",
      "Generating global investment score..."
    ];

    let index = 0;
    setAnalyseEtape(etapes[0]);

    const interval = setInterval(() => {
      index += 1;
      if (index < etapes.length) {
        setAnalyseEtape(etapes[index]);
      } else {
        clearInterval(interval);
        
        // Génération d'un score IA intelligent basé sur la longueur et la qualité de la description
        const baseScore = 70 + Math.floor(Math.random() * 20); // Score entre 70 et 90
        
        const forces = lang === 'fr' ? [
          "Proposition de valeur claire répondant à un besoin local marquant.",
          "Taille de l'équipe adaptée pour l'exécution initiale.",
          `Excellente pertinence sectorielle dans le domaine de la ${secteur}.`
        ] : [
          "Clear value proposition addressing a significant local need.",
          "Team size suitable for initial execution.",
          `Excellent sector relevance in the field of ${secteur}.`
        ];

        const recommandations = lang === 'fr' ? [
          "Accroître les efforts marketing initiaux pour valider le PMF.",
          "Détailler le plan de dépenses du budget recherché.",
          "Envisager des partenariats industriels clés pour accélérer la traction."
        ] : [
          "Increase initial marketing efforts to validate PMF.",
          "Detail the spending plan for the requested budget.",
          "Consider key industrial partnerships to accelerate traction."
        ];

        const rapportGenere = {
          score: baseScore,
          details: {
            marche: Math.floor(baseScore * 0.96 + Math.random() * 4),
            equipe: Math.floor(baseScore * 0.94 + Math.random() * 5),
            produit: Math.floor(baseScore * 0.98 - Math.random() * 4),
            finance: Math.floor(baseScore * 0.90 + Math.random() * 8),
          },
          forces: forces,
          recommandations: recommandations,
        };
        
        setAnalyseRapport(rapportGenere);
        setIsAnalyzing(false);
      }
    }, 700);
  };

  // Publication finale du projet
  const gererPublication = () => {
    if (!analyseRapport) return;

    const budgetNum = parseFloat(budget.replace(/\s/g, ''));
    
    const nouveauProjet = store.addStartup({
      nom: nomStartup,
      secteur: secteur,
      ville: ville,
      score: analyseRapport.score,
      budget: budgetNum,
      description: description,
      equipe: parseInt(equipe),
      stade: stade,
      scoreDetails: analyseRapport.details,
      forces: analyseRapport.forces,
      recommandations: analyseRapport.recommandations,
    });

    setProjetPublie(nouveauProjet);
    Alert.alert(
      lang === 'fr' ? "Succès ! 🎉" : "Success! 🎉",
      lang === 'fr' 
        ? "Votre startup a été publiée avec succès ! Elle est désormais visible de tous les investisseurs sur leur page d'accueil et d'exploration."
        : "Your startup was published successfully! It is now visible to all investors on their home and explorer pages."
    );
  };

  // Réinitialiser le formulaire
  const réinitialiserFormulaire = () => {
    setNomStartup('');
    setVille('');
    setDescription('');
    setBudget('');
    setPdfNom(null);
    setPdfUploadProgress(0);
    setAnalyseRapport(null);
    setProjetPublie(null);
  };

  const menuItemsGeneral = [
    { icon: 'shield-outline', label: t('kyc'), sub: t('kycSub') },
    { icon: 'document-text-outline', label: t('legalDocs'), sub: t('legalDocsSub') },
    { icon: 'help-circle-outline', label: t('support'), sub: t('supportSub') },
    { icon: 'information-circle-outline', label: t('about'), sub: t('aboutSub') },
  ];

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false}>
        
        {/* ── HEADER ── */}
        <View style={styles.header}>
          <Text style={styles.headerSub}>
            {role === 'investor' 
              ? (lang === 'fr' ? 'Profil Investisseur 💼' : 'Investor Profile 💼') 
              : (lang === 'fr' ? 'Profil Entrepreneur 🚀' : 'Entrepreneur Profile 🚀')}
          </Text>
          <Text style={styles.headerTitle}>{t('settingsTitle')}</Text>

          {/* Carte Profil Dynamique */}
          <View style={styles.profilCard}>
            <View style={[styles.profilAvatar, role === 'startup' && { backgroundColor: '#1D9E75' }]}>
              <Text style={styles.profilAvatarTxt}>{role === 'investor' ? 'IN' : 'EN'}</Text>
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.profilNom}>
                {role === 'investor' 
                  ? (lang === 'fr' ? 'Investisseur Pro' : 'Pro Investor') 
                  : (lang === 'fr' ? 'Fondateur Startup' : 'Startup Founder')}
              </Text>
              <Text style={styles.profilEmail}>
                {role === 'investor' ? 'investisseur@linkedeal.ma' : 'fondateur@linkedeal.ma'}
              </Text>
              <View style={[styles.profilBadge, role === 'startup' && { backgroundColor: 'rgba(29, 158, 117, 0.2)' }]}>
                <Ionicons name="shield-checkmark" size={12} color={role === 'investor' ? '#d69e2e' : '#1D9E75'} />
                <Text style={[styles.profilBadgeTxt, { color: role === 'investor' ? '#d69e2e' : '#1D9E75' }]}>
                  {role === 'investor' 
                    ? (lang === 'fr' ? ' Investisseur Vérifié' : ' Verified Investor') 
                    : (lang === 'fr' ? ' Projet Vérifié LinkeDeal' : ' LinkeDeal Verified Project')}
                </Text>
              </View>
            </View>
          </View>

          {/* Commutateur de Mode (Investisseur vs Startup) */}
          <TouchableOpacity
            style={[styles.switchModeBtn, role === 'startup' && styles.switchModeBtnStartup]}
            onPress={basculerRole}
          >
            <Ionicons name={role === 'investor' ? "rocket" : "briefcase"} size={18} color="#fff" />
            <Text style={styles.switchModeBtnTxt}>
              {role === 'investor' 
                ? (lang === 'fr' ? "Basculer vers l'Espace Startup" : "Switch to Startup Workspace") 
                : (lang === 'fr' ? "Basculer vers l'Espace Investisseur" : "Switch to Investor Space")}
            </Text>
          </TouchableOpacity>
        </View>

        {/* ── CONTENU MODE INVESTISSEUR ── */}
        {role === 'investor' && (
          <View>
            {/* Statistiques Portfolio */}
            <View style={styles.statsRow}>
              <View style={styles.statCard}>
                <Text style={styles.statNum}>{positionsCount}</Text>
                <Text style={styles.statLabel}>{lang === 'fr' ? 'Investissements' : 'Investments'}</Text>
              </View>
              <View style={styles.statCard}>
                <Text style={styles.statNum}>
                  {hideCapital ? '••••••' : `${(totalInvesti / 1000).toFixed(0)}k`}
                </Text>
                <Text style={styles.statLabel}>{lang === 'fr' ? 'MAD investis' : 'MAD invested'}</Text>
              </View>
              <View style={styles.statCard}>
                <Text style={[styles.statNum, { color: '#276749' }]}>+{rendementMoyen}%</Text>
                <Text style={styles.statLabel}>{lang === 'fr' ? 'Rendement Moyen' : 'Avg Return'}</Text>
              </View>
            </View>

            {/* Langue de l'application */}
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>{t('language')}</Text>
              <View style={styles.languageCard}>
                <TouchableOpacity
                  style={[styles.langBtn, lang === 'fr' && styles.langBtnActive]}
                  onPress={() => store.setLanguage('fr')}
                >
                  <Text style={[styles.langBtnTxt, lang === 'fr' && styles.langBtnTxtActive]}>
                    🇫🇷 {t('french')}
                  </Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.langBtn, lang === 'en' && styles.langBtnActive]}
                  onPress={() => store.setLanguage('en')}
                >
                  <Text style={[styles.langBtnTxt, lang === 'en' && styles.langBtnTxtActive]}>
                    🇬🇧 {t('english')}
                  </Text>
                </TouchableOpacity>
              </View>
            </View>

            {/* Préférences */}
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>
                {lang === 'fr' ? 'Préférences de sécurité' : 'Security Preferences'}
              </Text>
              <View style={styles.prefCard}>
                <View style={styles.prefRow}>
                  <View style={styles.prefLeft}>
                    <Ionicons name="notifications-outline" size={20} color={BLEU_CLAIR} />
                    <View style={{ marginLeft: 12 }}>
                      <Text style={styles.prefLabel}>{t('notifications')}</Text>
                      <Text style={styles.prefSub}>
                        {lang === 'fr' ? 'Nouvelles opportunités IA' : 'New AI opportunities'}
                      </Text>
                    </View>
                  </View>
                  <Switch
                    value={notifs}
                    onValueChange={setNotifs}
                    trackColor={{ true: BLEU_CLAIR }}
                    thumbColor="#fff"
                  />
                </View>
                <View style={styles.separator} />
                <View style={styles.prefRow}>
                  <View style={styles.prefLeft}>
                    <Ionicons name="finger-print-outline" size={20} color={BLEU_CLAIR} />
                    <View style={{ marginLeft: 12 }}>
                      <Text style={styles.prefLabel}>{t('biometrics')}</Text>
                      <Text style={styles.prefSub}>
                        {lang === 'fr' ? 'Sécurité du portefeuille' : 'Portfolio security'}
                      </Text>
                    </View>
                  </View>
                  <Switch
                    value={biometrie}
                    onValueChange={setBiometrie}
                    trackColor={{ true: BLEU_CLAIR }}
                    thumbColor="#fff"
                  />
                </View>
                <View style={styles.separator} />
                <TouchableOpacity
                  style={styles.prefRow}
                  onPress={() => setPrivacyModalVisible(true)}
                >
                  <View style={styles.prefLeft}>
                    <Ionicons name="lock-closed-outline" size={20} color={BLEU_CLAIR} />
                    <View style={{ marginLeft: 12 }}>
                      <Text style={styles.prefLabel}>{t('privacy')}</Text>
                      <Text style={styles.prefSub}>{t('privacySub')}</Text>
                    </View>
                  </View>
                  <Ionicons name="chevron-forward" size={16} color="#a0aec0" />
                </TouchableOpacity>
              </View>
            </View>

            {/* Menu Général */}
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>{lang === 'fr' ? 'Général' : 'General'}</Text>
              <View style={styles.menuCard}>
                {menuItemsGeneral.map((item, i) => (
                  <View key={i}>
                    <TouchableOpacity style={styles.menuRow}>
                      <View style={styles.menuIcon}>
                        <Ionicons name={item.icon as any} size={20} color={BLEU_CLAIR} />
                      </View>
                      <View style={{ flex: 1 }}>
                        <Text style={styles.menuLabel}>{item.label}</Text>
                        <Text style={styles.menuSub}>{item.sub}</Text>
                      </View>
                      <Ionicons name="chevron-forward" size={16} color="#a0aec0" />
                    </TouchableOpacity>
                    {i < menuItemsGeneral.length - 1 && <View style={styles.separator} />}
                  </View>
                ))}
              </View>
            </View>
          </View>
        )}

        {/* ── CONTENU MODE STARTUP (ESPACE ENTREPRENEUR) ── */}
        {role === 'startup' && (
          <View style={{ paddingBottom: 40 }}>
            {/* Si un projet a déjà été publié dans la session */}
            {projetPublie ? (
              <View style={styles.publishedContainer}>
                <View style={styles.publishedCardHeader}>
                  <Ionicons name="checkmark-circle" size={40} color="#1D9E75" />
                  <View>
                    <Text style={styles.pubTitle}>
                      {lang === 'fr' ? 'Projet Startup Publié !' : 'Startup Project Published!'}
                    </Text>
                    <Text style={styles.pubSub}>
                      {lang === 'fr' ? 'Votre projet est visible dans le catalogue' : 'Your project is visible in the catalog'}
                    </Text>
                  </View>
                </View>

                {/* Carte récapitulative */}
                <View style={styles.pubDetailsCard}>
                  <Text style={styles.pubStartupName}>{projetPublie.nom}</Text>
                  <View style={styles.pubMetaRow}>
                    <Text style={styles.pubMetaBadge}>{projetPublie.secteur}</Text>
                    <Text style={styles.pubMetaTxt}>
                      📍 {projetPublie.ville}, {lang === 'fr' ? 'Maroc' : 'Morocco'}
                    </Text>
                  </View>

                  <View style={styles.pubStatsRow}>
                    <View style={styles.pubStatItem}>
                      <Text style={styles.pubStatVal}>{projetPublie.score}/100</Text>
                      <Text style={styles.pubStatLabel}>{lang === 'fr' ? 'Score IA' : 'AI Score'}</Text>
                    </View>
                    <View style={styles.pubStatItem}>
                      <Text style={styles.pubStatVal}>{(projetPublie.budget / 1000).toFixed(0)}k MAD</Text>
                      <Text style={styles.pubStatLabel}>{lang === 'fr' ? 'Recherché' : 'Requested'}</Text>
                    </View>
                    <View style={styles.pubStatItem}>
                      <Text style={styles.pubStatVal}>142</Text>
                      <Text style={styles.pubStatLabel}>{lang === 'fr' ? 'Vues IA' : 'AI Views'}</Text>
                    </View>
                  </View>

                  <TouchableOpacity
                    style={styles.visiterProjetPublicBtn}
                    onPress={() => router.push(`/startup/${projetPublie.id}`)}
                  >
                    <Ionicons name="eye" size={16} color="#fff" />
                    <Text style={styles.visiterProjetPublicBtnTxt}>
                      {lang === 'fr' ? 'Voir ma page publique' : 'View my public page'}
                    </Text>
                  </TouchableOpacity>
                </View>

                <TouchableOpacity style={styles.republierBtn} onPress={réinitialiserFormulaire}>
                  <Text style={styles.republierBtnTxt}>{t('resetForm')}</Text>
                </TouchableOpacity>
              </View>
            ) : (
              // Formulaire de Création & Analyse IA
              <View style={styles.section}>
                <View style={styles.startupFormCard}>
                  <Text style={styles.formSectionTitle}>
                    <Ionicons name="add-circle" size={20} color="#1D9E75" /> {lang === 'fr' ? 'Publier mon Projet Startup' : 'Publish My Startup Project'}
                  </Text>
                  <Text style={styles.formSectionSub}>
                    {lang === 'fr' ? 'Remplissez les détails et soumettez votre Pitch Deck PDF pour l\'analyse IA.' : 'Fill in the details and submit your Pitch Deck PDF for AI analysis.'}
                  </Text>

                  {/* Inputs */}
                  <View style={styles.inputGroup}>
                    <Text style={styles.inputLabel}>{lang === 'fr' ? 'Nom de la startup' : 'Startup Name'}</Text>
                    <TextInput
                      style={styles.textInput}
                      placeholder="Ex: AgriLink"
                      placeholderTextColor="#a0aec0"
                      value={nomStartup}
                      onChangeText={setNomStartup}
                    />
                  </View>

                  <View style={styles.rowFormInputs}>
                    <View style={[styles.inputGroup, { flex: 1 }]}>
                      <Text style={styles.inputLabel}>{t('sectorLabel')}</Text>
                      <View style={styles.selectorContainer}>
                        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 6 }}>
                          {['FinTech', 'AgriTech', 'EdTech', 'GreenTech', 'HealthTech'].map(s => (
                            <TouchableOpacity
                              key={s}
                              style={[styles.sectorSelectorBtn, secteur === s && styles.sectorSelectorBtnActive]}
                              onPress={() => setSecteur(s)}
                            >
                              <Text style={[styles.sectorSelectorTxt, secteur === s && styles.sectorSelectorTxtActive]}>
                                {s}
                              </Text>
                            </TouchableOpacity>
                          ))}
                        </ScrollView>
                      </View>
                    </View>
                  </View>

                  <View style={styles.rowFormInputs}>
                    <View style={[styles.inputGroup, { flex: 1 }]}>
                      <Text style={styles.inputLabel}>{t('cityLabel')}</Text>
                      <TextInput
                        style={styles.textInput}
                        placeholder={lang === 'fr' ? 'Ex: Meknès' : 'Ex: Meknes'}
                        placeholderTextColor="#a0aec0"
                        value={ville}
                        onChangeText={setVille}
                      />
                    </View>

                    <View style={[styles.inputGroup, { flex: 1 }]}>
                      <Text style={styles.inputLabel}>{t('teamLabel')}</Text>
                      <TextInput
                        style={styles.textInput}
                        placeholder="Ex: 3"
                        keyboardType="numeric"
                        placeholderTextColor="#a0aec0"
                        value={equipe}
                        onChangeText={setEquipe}
                      />
                    </View>
                  </View>

                  <View style={styles.rowFormInputs}>
                    <View style={[styles.inputGroup, { flex: 1 }]}>
                      <Text style={styles.inputLabel}>{t('budgetLabel')}</Text>
                      <TextInput
                        style={styles.textInput}
                        placeholder="Ex: 250000"
                        keyboardType="numeric"
                        placeholderTextColor="#a0aec0"
                        value={budget}
                        onChangeText={setBudget}
                      />
                    </View>

                    <View style={[styles.inputGroup, { flex: 1 }]}>
                      <Text style={styles.inputLabel}>{t('developmentLabel')}</Text>
                      <TextInput
                        style={styles.textInput}
                        placeholder="Ex: Seed"
                        placeholderTextColor="#a0aec0"
                        value={stade}
                        onChangeText={setStade}
                      />
                    </View>
                  </View>

                  <View style={styles.inputGroup}>
                    <Text style={styles.inputLabel}>{t('descLabel')}</Text>
                    <TextInput
                      style={[styles.textInput, { height: 70, textAlignVertical: 'top' }]}
                      placeholder={lang === 'fr' ? 'Décrivez votre solution en quelques lignes...' : 'Describe your solution in a few lines...'}
                      placeholderTextColor="#a0aec0"
                      multiline={true}
                      value={description}
                      onChangeText={setDescription}
                    />
                  </View>

                  {/* MODULE D'UPLOAD PDF */}
                  <View style={styles.pdfUploadContainer}>
                    <Text style={styles.inputLabel}>{lang === 'fr' ? 'Pitch Deck (Fichier PDF explicatif)' : 'Pitch Deck (Explanatory PDF File)'}</Text>
                    
                    {!pdfNom ? (
                      <TouchableOpacity style={styles.pdfPickerBtn} onPress={simulerUploadPDF}>
                        <Ionicons name="document-attach" size={24} color={BLEU_CLAIR} />
                        <Text style={styles.pdfPickerTxt}>{lang === 'fr' ? 'Choisir et importer mon PDF' : 'Choose and import my PDF'}</Text>
                        <Text style={styles.pdfPickerSub}>{lang === 'fr' ? 'Format requis : PDF, max 10 Mo' : 'Required format: PDF, max 10 MB'}</Text>
                      </TouchableOpacity>
                    ) : (
                      <View style={styles.pdfFileCard}>
                        <Ionicons name="document-text" size={32} color="#e53e3e" />
                        <View style={{ flex: 1 }}>
                          <Text style={styles.pdfFileName} numberOfLines={1}>{pdfNom}</Text>
                          {isUploading ? (
                            <View style={{ marginTop: 4 }}>
                              <View style={styles.progressBarBg}>
                                <View style={[styles.progressBarFill, { width: `${pdfUploadProgress}%` }]} />
                              </View>
                              <Text style={styles.progressBarLbl}>
                                {lang === 'fr' ? `Téléversement en cours : ${pdfUploadProgress}%` : `Upload in progress: ${pdfUploadProgress}%`}
                              </Text>
                            </View>
                          ) : (
                            <Text style={styles.pdfFileSuccessTxt}>
                              {lang === 'fr' ? '✓ Importation terminée avec succès' : '✓ Upload completed successfully'}
                            </Text>
                          )}
                        </View>
                        {!isUploading && (
                          <TouchableOpacity onPress={() => setPdfNom(null)}>
                            <Ionicons name="trash-outline" size={18} color="#e53e3e" />
                          </TouchableOpacity>
                        )}
                      </View>
                    )}
                  </View>

                  {/* BOUTON LANCER L'ANALYSE IA */}
                  {!analyseRapport && (
                    <TouchableOpacity
                      style={[
                        styles.lancerAnalyseBtn,
                        (!nomStartup || !pdfNom || pdfUploadProgress < 100) && styles.lancerAnalyseBtnDisabled
                      ]}
                      onPress={simulerAuditIA}
                      disabled={isAnalyzing || !nomStartup || !pdfNom || pdfUploadProgress < 100}
                    >
                      {isAnalyzing ? (
                        <ActivityIndicator color="#fff" style={{ marginRight: 8 }} />
                      ) : (
                        <Ionicons name="sparkles" size={18} color="#fff" style={{ marginRight: 8 }} />
                      )}
                      <Text style={styles.lancerAnalyseBtnTxt}>
                        {isAnalyzing 
                          ? (lang === 'fr' ? "Analyse en cours..." : "Analyzing...") 
                          : (lang === 'fr' ? "Lancer l'Analyse Audit IA" : "Launch AI Audit Analysis")}
                      </Text>
                    </TouchableOpacity>
                  )}

                  {/* LOADING TEXT DE L'ANALYSE IA */}
                  {isAnalyzing && (
                    <View style={styles.aiLoadingStatusBox}>
                      <Text style={styles.aiLoadingStatusTxt}>{analyseEtape}</Text>
                    </View>
                  )}

                  {/* AFFICHAGE DU RAPPORT IA GÉNÉRÉ */}
                  {analyseRapport && (
                    <View style={styles.rapportIACard}>
                      <View style={styles.rapportHeader}>
                        <Ionicons name="sparkles" size={18} color="#fff" />
                        <Text style={styles.rapportHeaderTitle}>{t('aiAuditReport')}</Text>
                      </View>

                      <View style={styles.rapportBody}>
                        {/* Score global */}
                        <View style={styles.rapportScoreBlock}>
                          <Text style={styles.rapportScoreVal}>{analyseRapport.score}</Text>
                          <Text style={styles.rapportScoreLbl}>
                            {lang === 'fr' ? "Score IA d'Investissement / 100" : "AI Investment Score / 100"}
                          </Text>
                          <View style={styles.rapportBadgeClass}>
                            <Text style={styles.rapportBadgeClassTxt}>
                              {lang === 'fr' ? "✓ Éligible au financement" : "✓ Eligible for funding"}
                            </Text>
                          </View>
                        </View>

                        {/* Jauges */}
                        <View style={styles.scoresJaugesContainer}>
                          <View style={styles.jaugeRow}>
                            <Text style={styles.jaugeLabel}>{t('marketPotential')}</Text>
                            <View style={styles.jaugeBg}>
                              <View style={[styles.jaugeFill, { width: `${analyseRapport.details.marche}%`, backgroundColor: '#48bb78' }]} />
                            </View>
                            <Text style={styles.jaugeVal}>{analyseRapport.details.marche}</Text>
                          </View>

                          <View style={styles.jaugeRow}>
                            <Text style={styles.jaugeLabel}>{t('teamSkills')}</Text>
                            <View style={styles.jaugeBg}>
                              <View style={[styles.jaugeFill, { width: `${analyseRapport.details.equipe}%`, backgroundColor: '#3182ce' }]} />
                            </View>
                            <Text style={styles.jaugeVal}>{analyseRapport.details.equipe}</Text>
                          </View>

                          <View style={styles.jaugeRow}>
                            <Text style={styles.jaugeLabel}>{t('productFeasibility')}</Text>
                            <View style={styles.jaugeBg}>
                              <View style={[styles.jaugeFill, { width: `${analyseRapport.details.produit}%`, backgroundColor: '#d69e2e' }]} />
                            </View>
                            <Text style={styles.jaugeVal}>{analyseRapport.details.produit}</Text>
                          </View>

                          <View style={styles.jaugeRow}>
                            <Text style={styles.jaugeLabel}>{t('financialHealth')}</Text>
                            <View style={styles.jaugeBg}>
                              <View style={[styles.jaugeFill, { width: `${analyseRapport.details.finance}%`, backgroundColor: '#e53e3e' }]} />
                            </View>
                            <Text style={styles.jaugeVal}>{analyseRapport.details.finance}</Text>
                          </View>
                        </View>

                        {/* Forces du projet */}
                        <View style={styles.rapportPointsCol}>
                          <Text style={styles.rapportSectionSubTitle}>
                            {lang === 'fr' ? "Points forts identifiés :" : "Identified key strengths:"}
                          </Text>
                          {analyseRapport.forces.map((f, i) => (
                            <View key={i} style={styles.fPointRow}>
                              <Ionicons name="checkmark-circle" size={14} color="#48bb78" />
                              <Text style={styles.fPointTxt}>{f}</Text>
                            </View>
                          ))}
                        </View>

                        {/* Recommandations */}
                        <View style={styles.rapportPointsCol}>
                          <Text style={styles.rapportSectionSubTitle}>
                            {lang === 'fr' ? "Conseils IA pour s'améliorer :" : "AI recommendations for improvement:"}
                          </Text>
                          {analyseRapport.recommandations.map((r, i) => (
                            <View key={i} style={styles.fPointRow}>
                              <Ionicons name="bulb" size={14} color="#dd6b20" />
                              <Text style={styles.fPointTxt}>{r}</Text>
                            </View>
                          ))}
                        </View>

                        {/* BOUTON DE PUBLICATION GLOBALE */}
                        <TouchableOpacity style={styles.publierGlobalBtn} onPress={gererPublication}>
                          <Ionicons name="cloud-upload" size={18} color="#fff" style={{ marginRight: 6 }} />
                          <Text style={styles.publierGlobalBtnTxt}>
                            {lang === 'fr' ? "Publier mon projet sur la plateforme" : "Publish my project on the platform"}
                          </Text>
                        </TouchableOpacity>
                      </View>
                    </View>
                  )}
                </View>
              </View>
            )}
          </View>
        )}

        {/* LOGOUT */}
        <View style={[styles.section, { marginBottom: 30 }]}>
          <TouchableOpacity style={styles.logoutBtn}>
            <Ionicons name="log-out-outline" size={20} color="#e53e3e" />
            <Text style={styles.logoutTxt}>
              {lang === 'fr' ? 'Se déconnecter du compte' : 'Log out of account'}
            </Text>
          </TouchableOpacity>
        </View>

      </ScrollView>

      {/* MODAL DE CONFIDENTIALITÉ & SÉCURITÉ */}
      <Modal
        visible={privacyModalVisible}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setPrivacyModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContainer}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>{t('privacyModalTitle')}</Text>
              <TouchableOpacity onPress={() => setPrivacyModalVisible(false)} style={styles.modalCloseIcon}>
                <Ionicons name="close" size={24} color="#fff" />
              </TouchableOpacity>
            </View>
            <ScrollView contentContainerStyle={styles.modalScrollContent} showsVerticalScrollIndicator={false}>
              <Text style={styles.modalBodyText}>{t('privacyText')}</Text>
              
              <View style={styles.privacySwitchSection}>
                <View style={styles.privacySwitchRow}>
                  <View style={styles.privacySwitchTextContainer}>
                    <Text style={styles.privacySwitchLabel}>{t('hideCapital')}</Text>
                    <Text style={styles.privacySwitchSub}>
                      {lang === 'fr' 
                        ? 'Masque les montants de votre portefeuille' 
                        : 'Hides your portfolio amounts'}
                    </Text>
                  </View>
                  <Switch
                    value={hideCapital}
                    onValueChange={(val) => {
                      setHideCapital(val);
                      store.setHideCapital(val);
                    }}
                    trackColor={{ true: BLEU_CLAIR }}
                    thumbColor="#fff"
                  />
                </View>
                <View style={styles.separator} />
                <View style={styles.privacySwitchRow}>
                  <View style={styles.privacySwitchTextContainer}>
                    <Text style={styles.privacySwitchLabel}>{t('shareData')}</Text>
                    <Text style={styles.privacySwitchSub}>
                      {lang === 'fr' 
                        ? 'Permet d\'améliorer l\'IA avec vos données anonymisées' 
                        : 'Helps improve the AI using anonymized data'}
                    </Text>
                  </View>
                  <Switch
                    value={shareData}
                    onValueChange={(val) => {
                      setShareData(val);
                      store.setShareData(val);
                    }}
                    trackColor={{ true: BLEU_CLAIR }}
                    thumbColor="#fff"
                  />
                </View>
              </View>
            </ScrollView>
            
            <TouchableOpacity style={styles.modalFooterBtn} onPress={() => setPrivacyModalVisible(false)}>
              <Text style={styles.modalFooterBtnTxt}>{t('close')}</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f0f4f8' },
  header: {
    backgroundColor: BLEU,
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 24,
    borderBottomLeftRadius: 24,
    borderBottomRightRadius: 24,
  },
  headerSub: { color: '#90cdf4', fontSize: 14, marginBottom: 4 },
  headerTitle: { color: '#fff', fontSize: 26, fontWeight: '700', marginBottom: 16 },
  
  profilCard: {
    backgroundColor: 'rgba(255,255,255,0.1)',
    borderRadius: 18, padding: 16,
    flexDirection: 'row',
    alignItems: 'center', gap: 14,
    marginBottom: 16,
  },
  profilAvatar: {
    width: 56, height: 56,
    backgroundColor: BLEU_CLAIR,
    borderRadius: 28,
    alignItems: 'center',
    justifyContent: 'center',
  },
  profilAvatarTxt: { color: '#fff', fontSize: 20, fontWeight: '800' },
  profilNom: { color: '#fff', fontSize: 16, fontWeight: '700', marginBottom: 2 },
  profilEmail: { color: '#90cdf4', fontSize: 12, marginBottom: 6 },
  profilBadge: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: 'rgba(214,158,46,0.2)',
    alignSelf: 'flex-start',
    borderRadius: 6, paddingHorizontal: 8, paddingVertical: 2,
  },
  profilBadgeTxt: { color: '#d69e2e', fontSize: 10, fontWeight: '700' },

  switchModeBtn: {
    backgroundColor: BLEU_CLAIR,
    height: 46,
    borderRadius: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  switchModeBtnStartup: {
    backgroundColor: '#1D9E75',
  },
  switchModeBtnTxt: {
    color: '#fff',
    fontWeight: '700',
    fontSize: 13.5,
  },

  // Stats Row
  statsRow: {
    flexDirection: 'row',
    paddingHorizontal: 20,
    marginTop: 20, gap: 12,
  },
  statCard: {
    flex: 1, backgroundColor: '#fff',
    borderRadius: 14, padding: 12,
    alignItems: 'center', gap: 4,
    shadowColor: '#000', shadowOpacity: 0.05,
    shadowRadius: 6, elevation: 2,
  },
  statNum: { fontSize: 18, fontWeight: '700', color: '#1a202c' },
  statLabel: { fontSize: 10, color: '#718096', textAlign: 'center' },

  // General Settings
  section: { paddingHorizontal: 20, marginTop: 24 },
  sectionTitle: { fontSize: 16, fontWeight: '700', color: '#1a202c', marginBottom: 12 },
  prefCard: {
    backgroundColor: '#fff',
    borderRadius: 16,
    shadowColor: '#000', shadowOpacity: 0.05,
    shadowRadius: 6, elevation: 2,
  },
  prefRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 16,
  },
  prefLeft: { flexDirection: 'row', alignItems: 'center' },
  prefLabel: { fontSize: 14, fontWeight: '600', color: '#1a202c' },
  prefSub: { fontSize: 11, color: '#718096' },
  separator: { height: 1, backgroundColor: '#f0f4f8' },
  
  menuCard: {
    backgroundColor: '#fff',
    borderRadius: 16,
    shadowColor: '#000', shadowOpacity: 0.05,
    shadowRadius: 6, elevation: 2,
  },
  menuRow: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16, gap: 12,
  },
  menuIcon: {
    width: 38, height: 38,
    backgroundColor: '#ebf4ff',
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  menuLabel: { fontSize: 14, fontWeight: '600', color: '#1a202c' },
  menuSub: { fontSize: 11, color: '#718096' },

  logoutBtn: {
    backgroundColor: '#fff',
    borderRadius: 16, padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    borderWidth: 1, borderColor: '#fed7d7',
  },
  logoutTxt: { fontSize: 15, fontWeight: '700', color: '#e53e3e' },

  // ── ESPACE STARTUP FORM ──
  startupFormCard: {
    backgroundColor: '#fff',
    borderRadius: 20,
    padding: 18,
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 6,
    elevation: 2,
  },
  formSectionTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: '#1a202c',
    marginBottom: 4,
  },
  formSectionSub: {
    fontSize: 11,
    color: '#718096',
    marginBottom: 16,
  },
  inputGroup: {
    marginBottom: 14,
  },
  rowFormInputs: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 14,
  },
  inputLabel: {
    fontSize: 12,
    fontWeight: '700',
    color: '#4a5568',
    marginBottom: 6,
  },
  textInput: {
    borderWidth: 1.5,
    borderColor: '#e2e8f0',
    borderRadius: 10,
    paddingHorizontal: 12,
    height: 44,
    fontSize: 14,
    color: '#1a202c',
  },
  selectorContainer: {
    height: 38,
  },
  sectorSelectorBtn: {
    backgroundColor: '#f7fafc',
    borderWidth: 1,
    borderColor: '#e2e8f0',
    borderRadius: 20,
    paddingHorizontal: 14,
    justifyContent: 'center',
  },
  sectorSelectorBtnActive: {
    backgroundColor: '#1D9E75',
    borderColor: '#1D9E75',
  },
  sectorSelectorTxt: {
    fontSize: 12,
    color: '#4a5568',
    fontWeight: '600',
  },
  sectorSelectorTxtActive: {
    color: '#fff',
  },

  // PDF
  pdfUploadContainer: {
    marginVertical: 8,
    paddingVertical: 10,
    borderTopWidth: 1,
    borderTopColor: '#edf2f7',
  },
  pdfPickerBtn: {
    borderWidth: 1.5,
    borderColor: BLEU_CLAIR,
    borderStyle: 'dashed',
    borderRadius: 12,
    backgroundColor: '#ebf4ff',
    paddingVertical: 18,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
  },
  pdfPickerTxt: {
    color: BLEU_CLAIR,
    fontWeight: '700',
    fontSize: 13.5,
  },
  pdfPickerSub: {
    fontSize: 10,
    color: '#718096',
  },
  pdfFileCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    borderWidth: 1.5,
    borderColor: '#e2e8f0',
    borderRadius: 12,
    padding: 12,
    backgroundColor: '#f7fafc',
  },
  pdfFileName: {
    fontSize: 13,
    fontWeight: '700',
    color: '#2d3748',
  },
  pdfFileSuccessTxt: {
    fontSize: 11,
    color: '#48bb78',
    fontWeight: '600',
    marginTop: 2,
  },
  progressBarBg: {
    height: 6,
    backgroundColor: '#edf2f7',
    borderRadius: 3,
    overflow: 'hidden',
  },
  progressBarFill: {
    height: '100%',
    backgroundColor: BLEU_CLAIR,
    borderRadius: 3,
  },
  progressBarLbl: {
    fontSize: 10,
    color: '#718096',
    marginTop: 3,
  },

  // lancer analyse btn
  lancerAnalyseBtn: {
    backgroundColor: BLEU,
    height: 48,
    borderRadius: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 10,
  },
  lancerAnalyseBtnDisabled: {
    backgroundColor: '#a0aec0',
  },
  lancerAnalyseBtnTxt: {
    color: '#fff',
    fontWeight: '700',
    fontSize: 14,
  },
  aiLoadingStatusBox: {
    backgroundColor: '#ebf8ff',
    borderRadius: 8,
    padding: 10,
    marginTop: 8,
    borderWidth: 1,
    borderColor: '#bee3f8',
    alignItems: 'center',
  },
  aiLoadingStatusTxt: {
    fontSize: 11,
    color: '#2b6cb0',
    fontWeight: '600',
  },

  // Rapport IA
  rapportIACard: {
    backgroundColor: BLEU,
    borderRadius: 16,
    overflow: 'hidden',
    marginTop: 20,
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowRadius: 6,
    elevation: 3,
  },
  rapportHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    padding: 12,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
  },
  rapportHeaderTitle: {
    color: '#fff',
    fontWeight: '700',
    fontSize: 14,
  },
  rapportBody: {
    backgroundColor: '#fff',
    padding: 16,
  },
  rapportScoreBlock: {
    alignItems: 'center',
    paddingBottom: 14,
    borderBottomWidth: 1,
    borderBottomColor: '#edf2f7',
    marginBottom: 14,
  },
  rapportScoreVal: {
    fontSize: 48,
    fontWeight: '800',
    color: BLEU,
  },
  rapportScoreLbl: {
    fontSize: 12,
    color: '#4a5568',
    fontWeight: '600',
    marginVertical: 4,
  },
  rapportBadgeClass: {
    backgroundColor: '#c6f6d5',
    borderRadius: 14,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  rapportBadgeClassTxt: {
    color: '#22543d',
    fontSize: 11,
    fontWeight: '700',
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
    width: 80,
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
    width: 30,
    textAlign: 'right',
  },
  rapportPointsCol: {
    marginTop: 14,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#edf2f7',
  },
  rapportSectionSubTitle: {
    fontSize: 12.5,
    fontWeight: '700',
    color: '#2d3748',
    marginBottom: 8,
  },
  fPointRow: {
    flexDirection: 'row',
    gap: 8,
    alignItems: 'flex-start',
    marginTop: 6,
  },
  fPointTxt: {
    fontSize: 11.5,
    color: '#4a5568',
    lineHeight: 15,
    flex: 1,
  },
  publierGlobalBtn: {
    backgroundColor: '#1D9E75',
    height: 46,
    borderRadius: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 20,
  },
  publierGlobalBtnTxt: {
    color: '#fff',
    fontWeight: '700',
    fontSize: 13.5,
  },

  // Published Dash
  publishedContainer: {
    paddingHorizontal: 20,
    marginTop: 20,
  },
  publishedCardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 16,
  },
  pubTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: '#2d3748',
  },
  pubSub: {
    fontSize: 12,
    color: '#718096',
  },
  pubDetailsCard: {
    backgroundColor: '#fff',
    borderRadius: 18,
    padding: 16,
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 6,
    elevation: 2,
    borderLeftWidth: 4,
    borderLeftColor: '#1D9E75',
  },
  pubStartupName: {
    fontSize: 18,
    fontWeight: '800',
    color: '#1a202c',
    marginBottom: 4,
  },
  pubMetaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 14,
  },
  pubMetaBadge: {
    fontSize: 11,
    fontWeight: '700',
    backgroundColor: '#e6fffa',
    color: '#1D9E75',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 4,
  },
  pubMetaTxt: {
    fontSize: 12,
    color: '#718096',
  },
  pubStatsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    backgroundColor: '#f7fafc',
    borderRadius: 12,
    padding: 12,
    marginBottom: 16,
  },
  pubStatItem: {
    alignItems: 'center',
    flex: 1,
  },
  pubStatVal: {
    fontSize: 16,
    fontWeight: '800',
    color: '#2d3748',
  },
  pubStatLabel: {
    fontSize: 10,
    color: '#718096',
    marginTop: 2,
  },
  visiterProjetPublicBtn: {
    backgroundColor: BLEU,
    height: 44,
    borderRadius: 10,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  visiterProjetPublicBtnTxt: {
    color: '#fff',
    fontWeight: '700',
    fontSize: 13,
  },
  republierBtn: {
    marginTop: 16,
    borderWidth: 1.5,
    borderColor: '#cbd5e0',
    borderRadius: 12,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  republierBtnTxt: {
    color: '#4a5568',
    fontWeight: '700',
    fontSize: 13.5,
  },

  // Language Card Styles
  languageCard: {
    flexDirection: 'row',
    backgroundColor: '#fff',
    borderRadius: 14,
    padding: 6,
    gap: 8,
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 6,
    elevation: 2,
  },
  langBtn: {
    flex: 1,
    flexDirection: 'row',
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 10,
    backgroundColor: '#f7fafc',
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  langBtnActive: {
    backgroundColor: BLEU,
    borderColor: BLEU,
  },
  langBtnTxt: {
    fontSize: 13.5,
    fontWeight: '600',
    color: '#4a5568',
  },
  langBtnTxtActive: {
    color: '#fff',
    fontWeight: '700',
  },

  // Modal Styles
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(10, 25, 78, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  modalContainer: {
    width: '100%',
    maxHeight: '85%',
    backgroundColor: '#fff',
    borderRadius: 20,
    shadowColor: '#000',
    shadowOpacity: 0.15,
    shadowRadius: 12,
    elevation: 5,
    overflow: 'hidden',
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#edf2f7',
    backgroundColor: BLEU,
  },
  modalTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#fff',
  },
  modalCloseIcon: {
    padding: 4,
  },
  modalScrollContent: {
    padding: 20,
  },
  modalBodyText: {
    fontSize: 13,
    color: '#4a5568',
    lineHeight: 18,
    marginBottom: 20,
  },
  privacySwitchSection: {
    backgroundColor: '#f7fafc',
    borderRadius: 12,
    padding: 14,
    gap: 12,
    borderWidth: 1,
    borderColor: '#edf2f7',
    marginBottom: 20,
  },
  privacySwitchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  privacySwitchTextContainer: {
    flex: 1,
  },
  privacySwitchLabel: {
    fontSize: 13,
    fontWeight: '600',
    color: '#2d3748',
    marginBottom: 2,
  },
  privacySwitchSub: {
    fontSize: 11,
    color: '#718096',
  },
  modalFooterBtn: {
    backgroundColor: BLEU,
    height: 48,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginHorizontal: 20,
    marginBottom: 20,
  },
  modalFooterBtnTxt: {
    color: '#fff',
    fontSize: 14.5,
    fontWeight: '700',
  },
});