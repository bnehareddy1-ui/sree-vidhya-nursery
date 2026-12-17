import React, { useEffect, useMemo, useState } from 'react';
import { supabase } from './lib/supabase';

import {
  Leaf,
  ShoppingBag,
  Search,
  Menu,
  X,
  Plus,
  Minus,
  Trash2,
  MapPin,
  Phone,
  Sprout,
  ArrowRight,
  Flower2,
  LockKeyhole,
  LogOut,
  LayoutDashboard,
  ImagePlus,
  Save,
  Pencil,
  Eye,
  EyeOff
} from 'lucide-react';

import './App.css';

const PHONE_NUMBERS = ['9989243636', '9703177664'];

const LOCATION =
  'Rachuloor Gate, Srisailam Highway, Rangareddy District, Telangana, India';

const MAPS_LINK = 'https://maps.app.goo.gl/nuVjMBhPFhJ1qGAu6';

const OWNER_NAME = 'B. Rajeswara Reddy';

const FALLBACK_IMAGE =
  'https://images.unsplash.com/photo-1485955900006-10f4d324d411?auto=format&fit=crop&w=900&q=85';


function App() {

  // PUBLIC WEBSITE STATES

  const [plants, setPlants] = useState([]);
  const [categories, setCategories] = useState(['All Plants']);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [activeCategory, setActiveCategory] = useState('All Plants');
  const [search, setSearch] = useState('');

  const [cart, setCart] = useState([]);
  const [cartOpen, setCartOpen] = useState(false);
  const [mobileMenu, setMobileMenu] = useState(false);

  const [selectedSizes, setSelectedSizes] = useState({});
  const [aboutLanguage, setAboutLanguage] = useState('en');


  // OWNER AUTHENTICATION STATES

  const [session, setSession] = useState(null);
  const [isOwner, setIsOwner] = useState(false);

  const [showOwnerLogin, setShowOwnerLogin] = useState(false);
  const [showDashboard, setShowDashboard] = useState(false);

  const [ownerEmail, setOwnerEmail] = useState('');
  const [ownerPassword, setOwnerPassword] = useState('');

  const [loginLoading, setLoginLoading] = useState(false);
  const [loginError, setLoginError] = useState('');

  const [authChecking, setAuthChecking] = useState(true);
  // PASSWORD RESET STATES

const [resetMode, setResetMode] = useState(false);
const [newPassword, setNewPassword] = useState('');
const [confirmPassword, setConfirmPassword] = useState('');
const [resetMessage, setResetMessage] = useState('');
const [resetLoading, setResetLoading] = useState(false);



  // DASHBOARD STATES

  const [dashboardPlants, setDashboardPlants] = useState([]);
  const [dashboardCategories, setDashboardCategories] = useState([]);

  const [editingPlantId, setEditingPlantId] = useState(null);

  const [plantName, setPlantName] = useState('');
  const [plantDescription, setPlantDescription] = useState('');
  const [plantCategory, setPlantCategory] = useState('');
  const [plantImage, setPlantImage] = useState('');
  const [plantAvailable, setPlantAvailable] = useState(true);

  const [imageFile, setImageFile] = useState(null);

  const [plantSizes, setPlantSizes] = useState([
    { size_name: 'Small', price: '', stock: '' },
    { size_name: 'Medium', price: '', stock: '' },
    { size_name: 'Large', price: '', stock: '' }
  ]);

  const [savingPlant, setSavingPlant] = useState(false);
  const [dashboardMessage, setDashboardMessage] = useState('');
  const [dashboardError, setDashboardError] = useState('');


  // FETCH PUBLIC PLANTS

  async function fetchPlants() {

    setLoading(true);
    setError('');

    try {

      const { data, error } = await supabase
        .from('plants')
        .select(`
          id,
          name,
          description,
          image_url,
          is_available,
          categories ( name ),
          plant_sizes (
            id,
            size_name,
            price,
            stock
          )
        `)
        .eq('is_available', true)
        .order('created_at', { ascending: false });

      if (error) throw error;

      const formattedPlants = (data || []).map((plant) => ({

        id: plant.id,
        name: plant.name,
        category: plant.categories?.name || 'Other',
        description: plant.description || '',
        image: plant.image_url || FALLBACK_IMAGE,

        sizes: (plant.plant_sizes || []).map((size) => ({
          id: size.id,
          name: size.size_name,
          price: Number(size.price),
          stock: Number(size.stock)
        }))

      }));

      setPlants(formattedPlants);

      const { data: categoryData, error: categoryError } =
        await supabase
          .from('categories')
          .select('id, name')
          .order('name');

      if (categoryError) throw categoryError;

      const categoryNames = (categoryData || []).map(
        (category) => category.name
      );

      setCategories(['All Plants', ...categoryNames]);

      setDashboardCategories(categoryData || []);

    } catch (err) {

      console.error('Supabase error:', err.message);
      setError(err.message);

    } finally {

      setLoading(false);

    }

  }


  // INITIAL PUBLIC PLANT FETCH

  useEffect(() => {
    fetchPlants();
  }, []);


  // CHECK OWNER LOGIN SESSION

  useEffect(() => {

    let mounted = true;
    // DETECT PASSWORD RECOVERY LINK

if (
  window.location.hash.includes('type=recovery') ||
  new URLSearchParams(window.location.search).get('type') === 'recovery'
) {
  setResetMode(true);
  setShowOwnerLogin(false);
  setResetMessage('');
}

    async function checkOwner(user) {

      if (!user) {

        if (mounted) {
          setSession(null);
          setIsOwner(false);
        }

        return false;

      }

      const { data, error } = await supabase
        .from('owner_users')
        .select('user_id')
        .eq('user_id', user.id)
        .maybeSingle();

      if (error) {
        console.error('Owner verification error:', error.message);
      }

      const ownerVerified = Boolean(data && !error);

      if (mounted) {
        setSession(user);
        setIsOwner(ownerVerified);
      }

      return ownerVerified;

    }


    async function initialiseAuth() {

      const { data, error } = await supabase.auth.getSession();

      if (error) {
        console.error(error.message);
      }

      if (mounted) {
        await checkOwner(data?.session?.user || null);
        setAuthChecking(false);
      }

    }

    initialiseAuth();


    const {
      data: { subscription }
    } = supabase.auth.onAuthStateChange((event, newSession) => {

      if (!mounted) return;

      if (event === 'PASSWORD_RECOVERY') {

        setResetMode(true);
        setShowOwnerLogin(false);
        setResetMessage('');

      } else if (event === 'SIGNED_OUT') {

        setSession(null);
        setIsOwner(false);
        setShowDashboard(false);

      } else if (newSession?.user) {

        checkOwner(newSession.user);

      }

    });

    return () => {

      mounted = false;
      subscription.unsubscribe();

    };

  }, []);


  // OWNER LOGIN
  // SEND PASSWORD RESET EMAIL

async function handleForgotPassword() {
  if (!ownerEmail.trim()) {
    setLoginError('Please enter your registered owner email first.');
    return;
  }

  setLoginLoading(true);
  setLoginError('');

  try {
    const { error } = await supabase.auth.resetPasswordForEmail(
      ownerEmail.trim(),
      {
        redirectTo: window.location.origin
      }
    );

    if (error) throw error;

    setLoginError(
      'Password reset email sent! Please check your inbox.'
    );

  } catch (err) {
    setLoginError(err.message);
  } finally {
    setLoginLoading(false);
  }
}


// UPDATE NEW PASSWORD

async function handlePasswordUpdate(e) {
  e.preventDefault();

  if (newPassword.length < 8) {
    setResetMessage('Password must contain at least 8 characters.');
    return;
  }

  if (newPassword !== confirmPassword) {
    setResetMessage('Passwords do not match.');
    return;
  }

  setResetLoading(true);
  setResetMessage('');

  try {
    const { error } = await supabase.auth.updateUser({
      password: newPassword
    });

    if (error) throw error;

    await supabase.auth.signOut();

    setResetMode(false);
    setNewPassword('');
    setConfirmPassword('');
    setOwnerPassword('');

    setShowOwnerLogin(true);
    setLoginError('Password updated successfully! Please log in.');

  } catch (err) {
    setResetMessage(err.message);
  } finally {
    setResetLoading(false);
  }
}
  async function handleOwnerLogin(e) {

    e.preventDefault();

    setLoginLoading(true);
    setLoginError('');

    try {

      const { data, error } = await supabase.auth.signInWithPassword({

        email: ownerEmail.trim(),
        password: ownerPassword

      });

      if (error) throw error;

      const { data: ownerData, error: ownerError } = await supabase
        .from('owner_users')
        .select('user_id')
        .eq('user_id', data.user.id)
        .maybeSingle();

      if (ownerError) throw ownerError;

      if (!ownerData) {

        await supabase.auth.signOut();

        throw new Error(
          'This account is not authorised as a nursery owner.'
        );

      }

      setSession(data.user);
      setIsOwner(true);

      setShowOwnerLogin(false);
      setShowDashboard(true);

      setOwnerEmail('');
      setOwnerPassword('');
      setLoginError('');

      await fetchDashboardPlants();

    } catch (err) {

      setLoginError(
        err.message || 'Unable to log in. Please try again.'
      );

    } finally {

      setLoginLoading(false);

    }

  }


  // OWNER LOGOUT

  async function handleOwnerLogout() {

    const { error } = await supabase.auth.signOut();

    if (error) {
      alert(error.message);
      return;
    }

    setSession(null);
    setIsOwner(false);
    setShowDashboard(false);

    setEditingPlantId(null);
    resetPlantForm();

  }


  // FETCH DASHBOARD PLANTS
  // Unlike the public catalogue, this includes unavailable plants.

  async function fetchDashboardPlants() {

    const { data, error } = await supabase
      .from('plants')
      .select(`
        id,
        category_id,
        name,
        description,
        image_url,
        is_available,
        categories ( name ),
        plant_sizes (
          id,
          size_name,
          price,
          stock
        )
      `)
      .order('created_at', { ascending: false });

    if (error) {

      setDashboardError(error.message);
      return;

    }

    setDashboardPlants(data || []);

  }


  // RESET PLANT FORM

  function resetPlantForm() {

    setEditingPlantId(null);

    setPlantName('');
    setPlantDescription('');
    setPlantCategory('');

    setPlantImage('');
    setImageFile(null);

    setPlantAvailable(true);

    setPlantSizes([
      { size_name: 'Small', price: '', stock: '' },
      { size_name: 'Medium', price: '', stock: '' },
      { size_name: 'Large', price: '', stock: '' }
    ]);

    setDashboardMessage('');
    setDashboardError('');

  }


  // EDIT EXISTING PLANT

  function editPlant(plant) {

    setEditingPlantId(plant.id);

    setPlantName(plant.name);
    setPlantDescription(plant.description || '');

    setPlantCategory(plant.category_id || '');

    setPlantImage(plant.image_url || '');
    setImageFile(null);

    setPlantAvailable(plant.is_available);

    setPlantSizes(
      (plant.plant_sizes || []).map((size) => ({

        id: size.id,
        size_name: size.size_name,
        price: String(size.price),
        stock: String(size.stock)

      }))
    );

    setDashboardMessage('');
    setDashboardError('');

    window.scrollTo({
      top: 0,
      behavior: 'smooth'
    });

  }


  // ADD A SIZE ROW

  function addSizeRow() {

    setPlantSizes((current) => [

      ...current,

      {
        size_name: '',
        price: '',
        stock: ''
      }

    ]);

  }


  // UPDATE SIZE ROW

  function updateSizeRow(index, field, value) {

    setPlantSizes((current) =>

      current.map((size, i) =>

        i === index
          ? { ...size, [field]: value }
          : size

      )

    );

  }


  // REMOVE SIZE ROW

  function removeSizeRow(index) {

    setPlantSizes((current) =>
      current.filter((_, i) => i !== index)
    );

  }


  // SAVE PLANT

  async function savePlant(e) {

    e.preventDefault();

    if (!isOwner || !session) {
      setDashboardError('Please log in as an authorised owner.');
      return;
    }

    if (!plantName.trim()) {
      setDashboardError('Please enter a plant name.');
      return;
    }

    if (!plantCategory) {
      setDashboardError('Please select a category.');
      return;
    }

    const validSizes = plantSizes.filter(
      (size) =>
        size.size_name.trim() !== '' &&
        size.price !== '' &&
        size.stock !== '' &&
        Number(size.price) >= 0 &&
        Number(size.stock) >= 0
    );

    if (validSizes.length === 0) {
      setDashboardError('Please enter at least one valid size and price.');
      return;
    }

    setSavingPlant(true);
    setDashboardError('');
    setDashboardMessage('');

    try {

      let finalImageUrl = plantImage;

      // UPLOAD PHOTO

      if (imageFile) {

        const extension =
          imageFile.name.split('.').pop();

        const filePath =
          `${crypto.randomUUID()}.${extension}`;

        const { error: uploadError } = await supabase.storage
          .from('plant-images')
          .upload(filePath, imageFile, {

            upsert: false,
            contentType: imageFile.type

          });

        if (uploadError) throw uploadError;

        const { data: publicUrlData } = supabase.storage
          .from('plant-images')
          .getPublicUrl(filePath);

        finalImageUrl = publicUrlData.publicUrl;

      }


      // PLANT DATABASE DETAILS

      const plantDetails = {

        name: plantName.trim(),
        description: plantDescription.trim(),
        category_id: plantCategory,
        image_url: finalImageUrl || null,
        is_available: plantAvailable

      };


      let savedPlantId = editingPlantId;


      // UPDATE OR INSERT PLANT

      if (editingPlantId) {

        const { error: updateError } = await supabase
          .from('plants')
          .update(plantDetails)
          .eq('id', editingPlantId);

        if (updateError) throw updateError;

      } else {

        const { data, error: insertError } = await supabase
          .from('plants')
          .insert(plantDetails)
          .select('id')
          .single();

        if (insertError) throw insertError;

        savedPlantId = data.id;

      }


      // SAVE SIZE DETAILS

      if (editingPlantId) {

        const { error: deleteError } = await supabase
          .from('plant_sizes')
          .delete()
          .eq('plant_id', savedPlantId);

        if (deleteError) throw deleteError;

      }


      const sizeRows = validSizes.map((size) => ({

        plant_id: savedPlantId,
        size_name: size.size_name.trim(),
        price: Number(size.price),
        stock: Number(size.stock)

      }));


      const { error: sizeError } = await supabase
        .from('plant_sizes')
        .insert(sizeRows);

      if (sizeError) throw sizeError;


      setDashboardMessage(
        editingPlantId
          ? 'Plant updated successfully!'
          : 'New plant added successfully!'
      );

      resetPlantForm();

      await fetchDashboardPlants();
      await fetchPlants();

    } catch (err) {

      console.error(err);

      setDashboardError(
        err.message || 'Unable to save plant.'
      );

    } finally {

      setSavingPlant(false);

    }

  }


  // DELETE PLANT

  async function deletePlant(plantId) {

    if (!isOwner) return;

    const confirmed = window.confirm(
      'Are you sure you want to delete this plant? Its size and price entries will also be deleted.'
    );

    if (!confirmed) return;

    try {

      const { error: sizeError } = await supabase
        .from('plant_sizes')
        .delete()
        .eq('plant_id', plantId);

      if (sizeError) throw sizeError;

      const { error: plantError } = await supabase
        .from('plants')
        .delete()
        .eq('id', plantId);

      if (plantError) throw plantError;

      setDashboardMessage('Plant deleted successfully.');

      await fetchDashboardPlants();
      await fetchPlants();

      if (editingPlantId === plantId) {
        resetPlantForm();
      }

    } catch (err) {

      setDashboardError(err.message);

    }

  }


  // FILTER PUBLIC PLANTS

  const visiblePlants = useMemo(() => {

    return plants.filter((plant) => {

      const categoryMatch =
        activeCategory === 'All Plants' ||
        plant.category === activeCategory;

      const searchMatch =
        `${plant.name} ${plant.category}`
          .toLowerCase()
          .includes(search.toLowerCase());

      return categoryMatch && searchMatch;

    });

  }, [plants, activeCategory, search]);


  // CART CALCULATIONS

  const cartCount = cart.reduce(
    (sum, item) => sum + item.quantity,
    0
  );

  const cartTotal = cart.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  );


  // ADD TO CART

  function addToCart(plant) {

    if (!plant.sizes.length) {
      alert('Prices and sizes are not available for this plant yet.');
      return;
    }

    const sizeName =
      selectedSizes[plant.id] || plant.sizes[0].name;

    const selectedSize = plant.sizes.find(
      (size) => size.name === sizeName
    );

    if (!selectedSize || selectedSize.stock <= 0) {
      alert('This size is currently out of stock.');
      return;
    }

    const key = `${plant.id}-${selectedSize.id}`;

    setCart((current) => {

      const existing = current.find(
        (item) => item.key === key
      );

      if (existing) {

        if (existing.quantity >= selectedSize.stock) {
          alert('Available stock limit reached.');
          return current;
        }

        return current.map((item) =>
          item.key === key
            ? { ...item, quantity: item.quantity + 1 }
            : item
        );

      }

      return [
        ...current,
        {
          key,
          id: plant.id,
          name: plant.name,
          size: selectedSize.name,
          price: selectedSize.price,
          stock: selectedSize.stock,
          quantity: 1
        }
      ];

    });

    setCartOpen(true);

  }


  // CHANGE CART QUANTITY

  function changeQuantity(key, delta) {

    setCart((current) =>
      current
        .map((item) => {

          if (item.key !== key) {
            return item;
          }

          const newQuantity = item.quantity + delta;

          if (newQuantity > item.stock) {
            alert('Available stock limit reached.');
            return item;
          }

          return {
            ...item,
            quantity: newQuantity
          };

        })
        .filter((item) => item.quantity > 0)
    );

  }


  // WHATSAPP ORDER

  function sendWhatsAppOrder() {

    if (cart.length === 0) return;

    const lines = cart.map((item, index) =>

      `${index + 1}. ${item.name} - ${item.size} x ${item.quantity} = ₹${item.price * item.quantity}`

    );

    const message = `
Hello Sree Vidhya Nursery!

I'd like to enquire about these plants:

${lines.join('\n')}

Estimated total: ₹${cartTotal}

Please confirm availability.
    `;

    const url =
      `https://wa.me/91${PHONE_NUMBERS[0]}?text=${encodeURIComponent(message)}`;

    window.open(url, '_blank', 'noopener,noreferrer');

  }


  // SELECTED SIZE

  function getSelectedSize(plant) {

    if (!plant.sizes.length) {
      return null;
    }

    return plant.sizes.find(
      (size) =>
        size.name === selectedSizes[plant.id]
    ) || plant.sizes[0];

  }


  // DASHBOARD INPUT STYLE

  const inputStyle = {

    width: '100%',
    padding: '12px',
    border: '1px solid #dfe4d8',
    borderRadius: '4px',
    marginTop: '7px',
    marginBottom: '15px',
    background: '#fffefa',
    color: '#355d40',
    fontSize: '13px',
    boxSizing: 'border-box'

  };

  const dashboardButtonStyle = {

    padding: '11px 16px',
    border: 'none',
    borderRadius: '4px',
    background: '#355d40',
    color: 'white',
    cursor: 'pointer',
    fontSize: '12px',
    display: 'inline-flex',
    alignItems: 'center',
    gap: '7px'

  };


  return (

    <div className="site-shell">

      {/* ANNOUNCEMENT */}

      <div className="announcement">
        <Leaf size={14} />
        A little more green, a little more joy
        <span>✦</span>
        Welcome to Sree Vidhya Nursery
      </div>


      {/* HEADER */}

      <header className="header">

        <a className="brand" href="#home" aria-label="Sree Vidhya Nursery home">

          <span className="brand-mark">
            <Sprout size={25} />
          </span>

          <span>
  <strong style={{
    fontSize: '22px',
    fontWeight: '800',
    color: '#355d40',
    whiteSpace: 'nowrap'
  }}>
    SREE VIDHYA NURSERY
  </strong>
</span>

        </a>


        <button
          className="mobile-menu-button"
          onClick={() => setMobileMenu(!mobileMenu)}
          aria-label="Toggle menu"
        >
          {mobileMenu ? <X /> : <Menu />}
        </button>


        <nav className={mobileMenu ? 'nav nav-open' : 'nav'}>

          <a href="#home" onClick={() => setMobileMenu(false)}>
            Home
          </a>

          <a href="#plants" onClick={() => setMobileMenu(false)}>
            Our Plants
          </a>

          <a href="#about" onClick={() => setMobileMenu(false)}>
            About Us
          </a>

          <a href="#contact" onClick={() => setMobileMenu(false)}>
            Contact
          </a>

          {!authChecking && (

            <button
              onClick={() => {

                setMobileMenu(false);

                if (isOwner) {
                  setShowDashboard(true);
                  fetchDashboardPlants();
                } else {
                  setShowOwnerLogin(true);
                }

              }}
              style={{
                background: 'transparent',
                border: '1px solid #dce3d4',
                borderRadius: '25px',
                padding: '9px 14px',
                color: '#355d40',
                cursor: 'pointer',
                fontSize: '12px'
              }}
            >

              <LockKeyhole size={13} style={{ marginRight: '5px', verticalAlign: 'middle' }} />

              {isOwner ? 'Owner Dashboard' : 'Owner Login'}

            </button>

          )}

        </nav>


        <button
          className="cart-button"
          onClick={() => setCartOpen(true)}
        >
          <ShoppingBag size={18} />
          <span>My Cart</span>
          <b>{cartCount}</b>
        </button>

      </header>


      <main>

        {/* OWNER DASHBOARD */}

        {showDashboard && isOwner && (

          <section
            style={{
              padding: '45px 7.5%',
              background: '#f1f3eb',
              minHeight: '80vh'
            }}
          >

            <div style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              flexWrap: 'wrap',
              gap: '15px'
            }}>

              <div>

                <span className="eyebrow">
                  <LayoutDashboard size={15} />
                  NURSERY MANAGEMENT
                </span>

                <h2 style={{
                  fontFamily: 'Playfair Display, serif',
                  color: '#2d5037',
                  fontSize: '36px',
                  margin: '12px 0'
                }}>
                  Owner Dashboard
                </h2>

                <p style={{ color: '#788276', fontSize: '13px' }}>
                  Manage your nursery plants, photos, prices and stock.
                </p>

              </div>

              <button
                onClick={handleOwnerLogout}
                style={{
                  ...dashboardButtonStyle,
                  background: '#8a574c'
                }}
              >
                <LogOut size={15} />
                Logout
              </button>

            </div>


            {dashboardMessage && (

              <p style={{
                background: '#e2eddf',
                color: '#355d40',
                padding: '13px',
                marginTop: '20px'
              }}>
                {dashboardMessage}
              </p>

            )}


            {dashboardError && (

              <p style={{
                background: '#f7e5e1',
                color: '#9a3e32',
                padding: '13px',
                marginTop: '20px'
              }}>
                {dashboardError}
              </p>

            )}


            {/* PLANT FORM */}

            <div style={{
              background: '#fffefa',
              padding: '25px',
              marginTop: '25px',
              border: '1px solid #e8e9df',
              maxWidth: '850px'
            }}>

              <h3 style={{
                color: '#355d40',
                fontFamily: 'Playfair Display, serif',
                fontSize: '24px'
              }}>
                {editingPlantId ? 'Edit Plant' : 'Add New Plant'}
              </h3>


              <form onSubmit={savePlant}>

                <label>
                  Plant name

                  <input
                    style={inputStyle}
                    value={plantName}
                    onChange={(e) => setPlantName(e.target.value)}
                    placeholder="Example: Money Plant"
                    required
                  />

                </label>


                <label>
                  Description

                  <textarea
                    style={{ ...inputStyle, minHeight: '90px' }}
                    value={plantDescription}
                    onChange={(e) => setPlantDescription(e.target.value)}
                    placeholder="Write a short description..."
                  />

                </label>


                <label>
                  Category

                  <select
                    style={inputStyle}
                    value={plantCategory}
                    onChange={(e) => setPlantCategory(e.target.value)}
                    required
                  >

                    <option value="">Select category</option>

                    {dashboardCategories.map((category) => (

                      <option key={category.id} value={category.id}>
                        {category.name}
                      </option>

                    ))}

                  </select>

                </label>


                <label style={{ display: 'block', marginBottom: '10px' }}>
                  Plant photo
                </label>


                {plantImage && (

                  <img
                    src={plantImage}
                    alt="Plant preview"
                    style={{
                      width: '130px',
                      height: '120px',
                      objectFit: 'cover',
                      display: 'block',
                      marginBottom: '12px'
                    }}
                  />

                )}


                <label style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '10px',
                  padding: '15px',
                  border: '1px dashed #b9c8b0',
                  color: '#526b4d',
                  cursor: 'pointer',
                  marginBottom: '20px'
                }}>

                  <ImagePlus size={20} />

                  Choose a photo from your computer

                  <input
                    type="file"
                    accept="image/*"
                    style={{ display: 'none' }}
                    onChange={(e) => {
                      setImageFile(e.target.files?.[0] || null);
                    }}
                  />

                </label>

                {imageFile && (
                  <small style={{ display: 'block', marginBottom: '15px' }}>
                    Selected: {imageFile.name}
                  </small>
                )}


                {/* AVAILABILITY */}

                <label style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '10px',
                  marginBottom: '25px',
                  color: '#526b4d'
                }}>

                  <input
                    type="checkbox"
                    checked={plantAvailable}
                    onChange={(e) => setPlantAvailable(e.target.checked)}
                  />

                  Show this plant in the public catalogue

                </label>


                {/* SIZES AND PRICES */}

                <h3 style={{
                  fontFamily: 'Playfair Display, serif',
                  color: '#355d40'
                }}>
                  Sizes, Prices and Stock
                </h3>


                {plantSizes.map((size, index) => (

                  <div
                    key={index}
                    style={{
                      display: 'grid',
                      gridTemplateColumns: '1.2fr 1fr 1fr auto',
                      gap: '10px',
                      alignItems: 'center',
                      marginBottom: '10px'
                    }}
                  >

                    <input
                      style={{ ...inputStyle, marginBottom: 0 }}
                      placeholder="Size"
                      value={size.size_name}
                      onChange={(e) =>
                        updateSizeRow(index, 'size_name', e.target.value)
                      }
                    />

                    <input
                      style={{ ...inputStyle, marginBottom: 0 }}
                      type="number"
                      min="0"
                      placeholder="Price ₹"
                      value={size.price}
                      onChange={(e) =>
                        updateSizeRow(index, 'price', e.target.value)
                      }
                    />

                    <input
                      style={{ ...inputStyle, marginBottom: 0 }}
                      type="number"
                      min="0"
                      placeholder="Stock"
                      value={size.stock}
                      onChange={(e) =>
                        updateSizeRow(index, 'stock', e.target.value)
                      }
                    />

                    <button
                      type="button"
                      onClick={() => removeSizeRow(index)}
                      aria-label="Remove size"
                      style={{
                        border: 'none',
                        background: '#f5e9e5',
                        color: '#94584d',
                        padding: '10px',
                        cursor: 'pointer'
                      }}
                    >
                      <Trash2 size={16} />
                    </button>

                  </div>

                ))}


                <button
                  type="button"
                  onClick={addSizeRow}
                  style={{
                    ...dashboardButtonStyle,
                    background: '#718b68',
                    marginTop: '10px'
                  }}
                >
                  <Plus size={15} />
                  Add another size
                </button>


                <div style={{
                  display: 'flex',
                  gap: '10px',
                  flexWrap: 'wrap',
                  marginTop: '25px'
                }}>

                  <button
                    type="submit"
                    disabled={savingPlant}
                    style={dashboardButtonStyle}
                  >

                    <Save size={16} />

                    {savingPlant
                      ? 'Saving...'
                      : editingPlantId
                        ? 'Update Plant'
                        : 'Save New Plant'}

                  </button>


                  {editingPlantId && (

                    <button
                      type="button"
                      onClick={resetPlantForm}
                      style={{
                        ...dashboardButtonStyle,
                        background: '#899184'
                      }}
                    >
                      Cancel Editing
                    </button>

                  )}

                </div>

              </form>

            </div>


            {/* EXISTING PLANTS */}

            <div style={{ marginTop: '40px' }}>

              <h3 style={{
                fontFamily: 'Playfair Display, serif',
                color: '#355d40',
                fontSize: '25px'
              }}>
                Manage Existing Plants
              </h3>


              {dashboardPlants.map((plant) => (

                <div
                  key={plant.id}
                  style={{
                    background: '#fffefa',
                    padding: '15px',
                    marginTop: '12px',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '15px',
                    flexWrap: 'wrap',
                    border: '1px solid #e8e9df'
                  }}
                >

                  <img
                    src={plant.image_url || FALLBACK_IMAGE}
                    alt={plant.name}
                    style={{
                      width: '75px',
                      height: '75px',
                      objectFit: 'cover'
                    }}
                  />

                  <div style={{ flex: 1, minWidth: '150px' }}>

                    <strong style={{
                      color: '#355d40',
                      fontFamily: 'Playfair Display, serif',
                      fontSize: '17px'
                    }}>
                      {plant.name}
                    </strong>

                    <p style={{
                      color: '#899184',
                      fontSize: '11px',
                      margin: '5px 0'
                    }}>
                      {plant.categories?.name || 'Other'}
                    </p>

                    <small style={{
                      color: plant.is_available ? '#527b4c' : '#a05c50'
                    }}>
                      {plant.is_available ? 'Available' : 'Hidden from public'}
                    </small>

                  </div>


                  <button
                    onClick={() => editPlant(plant)}
                    style={dashboardButtonStyle}
                  >
                    <Pencil size={14} />
                    Edit
                  </button>


                  <button
                    onClick={() => deletePlant(plant.id)}
                    style={{
                      ...dashboardButtonStyle,
                      background: '#a05c50'
                    }}
                  >
                    <Trash2 size={14} />
                    Delete
                  </button>

                </div>

              ))}

              {dashboardPlants.length === 0 && (
                <p style={{ color: '#788276' }}>
                  No plants found.
                </p>
              )}

            </div>


            <button
              onClick={() => {
                setShowDashboard(false);
                resetPlantForm();
              }}
              style={{
                ...dashboardButtonStyle,
                marginTop: '30px',
                background: '#718b68'
              }}
            >
              Return to Website
            </button>

          </section>

        )}


        {/* PUBLIC WEBSITE */}

        {!showDashboard && (

          <>

            {/* HERO SECTION */}

            <section className="hero" id="home">

              <div className="hero-copy">

                <span className="eyebrow">
                  <Leaf size={15} />
                  GROW YOUR OWN LITTLE PARADISE
                </span>

                <h1>
                  Bring home a little <em>more green.</em>
                </h1>

                <p>
                  Find plants that make your spaces feel warmer,
                  calmer and more alive. Let's grow something
                  beautiful together.
                </p>

                <a className="primary-button" href="#plants">
                  Explore our plants
                  <ArrowRight size={17} />
                </a>

                <div className="hero-note">

                  <span className="note-icon">
                    <Flower2 size={19} />
                  </span>

                  <span>
                    <strong>Rooted in care</strong>
                    <small>
                      Plants for every space and every story
                    </small>
                  </span>

                </div>

              </div>


              <div className="hero-visual">

                <img
                  src="https://images.unsplash.com/photo-1441974231531-c6227db76b6e?auto=format&fit=crop&w=1300&q=90"
                  alt="Lush green garden"
                />

                <div className="image-caption">
                  <span>✿</span>
                  Find your happy place in green
                </div>

              </div>

              <div className="hero-leaf leaf-one">✳</div>
              <div className="hero-leaf leaf-two">✿</div>

            </section>


            {/* BENEFITS */}

            <section className="benefits">

              <div>
                <span><Sprout /></span>
                <p>
                  <strong>A plant for every space</strong>
                  <small>From cosy corners to open gardens</small>
                </p>
              </div>

              <div>
                <span><Leaf /></span>
                <p>
                  <strong>Carefully nurtured</strong>
                  <small>Grown with attention and love</small>
                </p>
              </div>

              <div>
                <span><Flower2 /></span>
                <p>
                  <strong>More joy, naturally</strong>
                  <small>Make everyday spaces bloom</small>
                </p>
              </div>

            </section>


            {/* PLANTS SECTION */}

            <section className="plants-section section-wrap" id="plants">

              <div className="section-heading">

                <div>

                  <span className="eyebrow">
                    A GREEN THUMB STARTS HERE
                  </span>

                  <h2>
                    Find your new <em>favourite.</em>
                  </h2>

                  <p>
                    Browse our collection of plants and choose
                    the ones you love.
                  </p>

                </div>


                <div className="search-box">
                  <Search size={18} />

                  <input
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Search plants..."
                    aria-label="Search plants"
                  />
                </div>

              </div>


              <div className="category-row">

                {categories.map((category) => (

                  <button
                    key={category}
                    className={
                      activeCategory === category
                        ? 'category-chip active'
                        : 'category-chip'
                    }
                    onClick={() => setActiveCategory(category)}
                  >
                    {category}
                  </button>

                ))}

              </div>


              {loading && (

                <div className="empty-state">
                  <Sprout size={30} />
                  <p>Growing our plant collection...</p>
                </div>

              )}


              {!loading && error && (

                <div className="empty-state">

                  <p>Unable to load plants.</p>

                  <small>{error}</small>

                  <button
                    className="primary-button"
                    onClick={fetchPlants}
                  >
                    Try again
                  </button>

                </div>

              )}


              {!loading && !error && (

                <div className="plant-grid">

                  {visiblePlants.map((plant) => {

                    const selectedSize = getSelectedSize(plant);

                    return (

                      <article
                        className="plant-card"
                        key={plant.id}
                      >

                        <div className="plant-image">

                          <img
                            src={plant.image}
                            alt={plant.name}
                            loading="lazy"
                            onError={(e) => {
                              e.currentTarget.src = FALLBACK_IMAGE;
                            }}
                          />

                        </div>


                        <div className="plant-info">

                          <span className="plant-category">
                            {plant.category}
                          </span>

                          <h3>{plant.name}</h3>

                          <p>{plant.description}</p>


                          {plant.sizes.length > 0 ? (

                            <div className="plant-buy-row">

                              <label className="size-select">

                                <span className="sr-only">
                                  Choose size for {plant.name}
                                </span>

                                <select
                                  value={selectedSize?.name || ''}
                                  onChange={(e) =>
                                    setSelectedSizes({
                                      ...selectedSizes,
                                      [plant.id]: e.target.value
                                    })
                                  }
                                >

                                  {plant.sizes.map((size) => (

                                    <option
                                      key={size.id}
                                      value={size.name}
                                      disabled={size.stock <= 0}
                                    >
                                      {size.name}
                                      {size.stock <= 0 ? ' (Out of stock)' : ''}
                                    </option>

                                  ))}

                                </select>

                              </label>


                              <strong className="plant-price">
                                ₹{selectedSize?.price ?? '—'}
                              </strong>

                            </div>

                          ) : (

                            <p>Price on request</p>

                          )}


                          {selectedSize && (

                            <small>
                              {selectedSize.stock > 0
                                ? `${selectedSize.stock} available`
                                : 'Out of stock'}
                            </small>

                          )}


                          <button
                            className="add-button"
                            onClick={() => addToCart(plant)}
                            disabled={
                              !selectedSize ||
                              selectedSize.stock <= 0
                            }
                          >
                            <Plus size={16} />
                            Add to cart
                          </button>

                        </div>

                      </article>

                    );

                  })}

                </div>

              )}


              {!loading && !error && visiblePlants.length === 0 && (

                <div className="empty-state">
                  No plants found. Try another search or category.
                </div>

              )}

            </section>


            {/* ABOUT SECTION */}

            {/* ABOUT SECTION */}

<section className="about-section" id="about">

  <div className="about-photo">
    <img
      src="https://images.unsplash.com/photo-1416879595882-3373a0480b5b?auto=format&fit=crop&w=1100&q=85"
      alt="Sree Vidhya Nursery"
    />
  </div>

  <div className="about-copy">

    <span className="eyebrow">
      ESTABLISHED IN 2008
    </span>

    <h2>
      About Sree Vidhya Nursery
    </h2>

    <div style={{
      display: 'flex',
      gap: '10px',
      flexWrap: 'wrap',
      margin: '20px 0'
    }}>

      {[
        { id: 'en', label: 'English' },
        { id: 'te', label: 'తెలుగు' },
        { id: 'hi', label: 'हिंदी' }
      ].map((language) => (

        <button
          key={language.id}
          onClick={() => setAboutLanguage(language.id)}
          style={{
            padding: '10px 17px',
            border: '1px solid #718b68',
            borderRadius: '25px',
            background: aboutLanguage === language.id
              ? '#355d40'
              : 'transparent',
            color: aboutLanguage === language.id
              ? 'white'
              : '#355d40',
            cursor: 'pointer'
          }}
        >
          {language.label}
        </button>

      ))}

    </div>

    {aboutLanguage === 'en' && (
      <div>
        <p>
          Welcome to Sree Vidhya Nursery!
        </p>

        <p>
          Established in 2008, Sree Vidhya Nursery
          has been serving customers with quality
          plants and excellent service for over
          18 years. We have earned the trust and
          satisfaction of numerous customers
          through our dedication and experience.
        </p>

        <p>
          We offer a wide variety of indoor plants,
          outdoor plants, flowering plants, fruit
          plants and different varieties of mango plants.
        </p>

        <p>
          Our owner, B. Rajeswara Reddy, is also
          an experienced landscaping contractor
          with expertise in creating beautiful
          green spaces.
        </p>

        <p>
          <strong>Growing Green Since 2008!</strong>
        </p>
      </div>
    )}

    {aboutLanguage === 'te' && (
      <div>
        <p>
          శ్రీ విద్యా నర్సరీకి స్వాగతం!
        </p>

        <p>
          2008లో ప్రారంభమైన శ్రీ విద్యా నర్సరీ,
          నాణ్యమైన మొక్కలు మరియు మంచి సేవలతో
          ఎన్నో సంవత్సరాలుగా వినియోగదారులకు
          సేవలందిస్తోంది. మా సేవలు మరియు
          నాణ్యతతో అనేక మంది వినియోగదారుల
          నమ్మకాన్ని సంపాదించుకున్నాము.
        </p>

        <p>
          మా వద్ద ఇండోర్ మొక్కలు, అవుట్‌డోర్
          మొక్కలు, పూల మొక్కలు, పండ్ల మొక్కలు
          మరియు వివిధ రకాల మామిడి మొక్కలు
          అందుబాటులో ఉన్నాయి.
        </p>

        <p>
          మా యజమాని బి. రాజేశ్వర రెడ్డి గారు
          అనుభవజ్ఞులైన ల్యాండ్‌స్కేపింగ్
          కాంట్రాక్టర్ కూడా. అందమైన పచ్చని
          ప్రదేశాలను రూపొందించడంలో ఆయనకు
          మంచి అనుభవం ఉంది.
        </p>

        <p>
          <strong>2008 నుండి పచ్చదనానికి మా అంకితభావం!</strong>
        </p>
      </div>
    )}

    {aboutLanguage === 'hi' && (
      <div>
        <p>
          श्री विद्या नर्सरी में आपका स्वागत है!
        </p>

        <p>
          2008 में स्थापित श्री विद्या नर्सरी
          कई वर्षों से अपने ग्राहकों को
          गुणवत्तापूर्ण पौधे और बेहतरीन सेवाएँ
          प्रदान कर रही है। हमने अपनी गुणवत्ता
          और सेवाओं से अनेक ग्राहकों का विश्वास
          और संतुष्टि प्राप्त की है।
        </p>

        <p>
          हमारे यहाँ इनडोर पौधे, आउटडोर पौधे,
          फूलों के पौधे, फलों के पौधे और आम की
          विभिन्न किस्में उपलब्ध हैं।
        </p>

        <p>
          हमारे मालिक बी. राजेश्वर रेड्डी एक
          अनुभवी लैंडस्केपिंग ठेकेदार भी हैं।
          उन्हें सुंदर और हरे-भरे स्थान विकसित
          करने का अच्छा अनुभव है।
        </p>

        <p>
          <strong>2008 से हरियाली की ओर!</strong>
        </p>
      </div>
    )}

    <a href="#contact" className="text-link">
      Get in touch
      <ArrowRight size={16} />
    </a>

  </div>

</section>


            {/* CONTACT SECTION */}

            <div className="contact-card">

<div className="contact-line">
  <span><Phone /></span>

  <div>
    <small>Call our nursery</small>

    <a href={`tel:${PHONE_NUMBERS[0]}`}>
      {PHONE_NUMBERS[0]}
    </a>

    <a href={`tel:${PHONE_NUMBERS[1]}`}>
      {PHONE_NUMBERS[1]}
    </a>
  </div>
</div>

<div className="contact-line">
  <span><Sprout /></span>

  <div>
    <small>Owner</small>
    <p><strong>{OWNER_NAME}</strong></p>
    <p>Landscaping Contractor</p>
  </div>
</div>

<div className="contact-line">
  <span><MapPin /></span>

  <div>
    <small>Visit our nursery</small>

    <p>{LOCATION}</p>

    <a
      href={MAPS_LINK}
      target="_blank"
      rel="noopener noreferrer"
      style={{
        display: 'inline-block',
        marginTop: '8px',
        color: '#527b4c',
        fontWeight: '600'
      }}
    >
      Get Directions →
    </a>
  </div>
</div>

</div>


            {/* FOOTER */}

            <footer className="footer">

              <a className="brand footer-brand" href="#home">

                <span className="brand-mark">
                  <Sprout size={23} />
                </span>

                <span>
                  <strong>Sree Vidhya</strong>
                  <small>N U R S E R Y</small>
                </span>

              </a>

              <p>
                Grow something beautiful. One plant at a time.
              </p>

              <span>
                © {new Date().getFullYear()} Sree Vidhya Nursery
              </span>

            </footer>

          </>

        )}

      </main>
      {/* SET NEW PASSWORD SCREEN */}

{resetMode && (
  <div
    className="overlay"
    style={{
      justifyContent: 'center',
      alignItems: 'center'
    }}
  >
    <div style={{
      width: 'min(420px, 92%)',
      background: '#fbfaf5',
      padding: '35px',
      boxSizing: 'border-box'
    }}>

      <span className="eyebrow">
        <LockKeyhole size={15} />
        PASSWORD RECOVERY
      </span>

      <h2 style={{
        color: '#2d5037',
        fontFamily: 'Playfair Display, serif',
        fontSize: '28px'
      }}>
        Set New Password
      </h2>

      <p style={{
        color: '#788276',
        fontSize: '12px'
      }}>
        Enter your new password below.
      </p>

      <form onSubmit={handlePasswordUpdate}>

        <label>
          New Password

          <input
            type="password"
            style={inputStyle}
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            minLength="8"
            required
          />
        </label>

        <label>
          Confirm Password

          <input
            type="password"
            style={inputStyle}
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            minLength="8"
            required
          />
        </label>

        {resetMessage && (
          <p style={{
            color: '#527b4c',
            fontSize: '12px'
          }}>
            {resetMessage}
          </p>
        )}

        <button
          type="submit"
          className="primary-button"
          style={{ width: '100%' }}
          disabled={resetLoading}
        >
          {resetLoading ? 'Updating...' : 'Update Password'}
        </button>

      </form>

    </div>
  </div>
)}


      {/* OWNER LOGIN MODAL */}

      {showOwnerLogin && (

        <div
          className="overlay"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) {
              setShowOwnerLogin(false);
              setLoginError('');
            }
          }}
          style={{ justifyContent: 'center', alignItems: 'center' }}
        >

          <div style={{
            width: 'min(420px, 92%)',
            background: '#fbfaf5',
            padding: '35px',
            boxSizing: 'border-box'
          }}>

            <div style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center'
            }}>

              <span className="eyebrow">
                <LockKeyhole size={15} />
                NURSERY OWNER
              </span>

              <button
                className="icon-button"
                onClick={() => {
                  setShowOwnerLogin(false);
                  setLoginError('');
                }}
              >
                <X />
              </button>

            </div>


            <h2 style={{
              color: '#2d5037',
              fontFamily: 'Playfair Display, serif',
              fontSize: '30px',
              marginBottom: '8px'
            }}>
              Welcome back
            </h2>

            <p style={{
              color: '#788276',
              fontSize: '12px',
              lineHeight: '1.7'
            }}>
              Log in to manage your nursery collection.
            </p>


            <form onSubmit={handleOwnerLogin}>

              <label style={{
                display: 'block',
                color: '#526252',
                fontSize: '12px',
                marginTop: '20px'
              }}>
                Email address

                <input
                  type="email"
                  style={inputStyle}
                  value={ownerEmail}
                  onChange={(e) => setOwnerEmail(e.target.value)}
                  placeholder="Enter owner email"
                  required
                />

              </label>


              <label style={{
                display: 'block',
                color: '#526252',
                fontSize: '12px'
              }}>
                Password

                <input
                  type="password"
                  style={inputStyle}
                  value={ownerPassword}
                  onChange={(e) => setOwnerPassword(e.target.value)}
                  placeholder="Enter password"
                  required
                />

              </label>


              <button
  type="button"
  onClick={handleForgotPassword}
  disabled={loginLoading}
  style={{
    background: 'none',
    border: 'none',
    color: '#527b4c',
    cursor: 'pointer',
    fontSize: '12px',
    padding: '5px 0',
    textDecoration: 'underline'
  }}
>
  Forgot Password?
</button>

{loginError && (
  <p style={{
    color: '#a04436',
    fontSize: '12px',
    lineHeight: '1.6'
  }}>
    {loginError}
  </p>
)}


              <button
                type="submit"
                disabled={loginLoading}
                className="primary-button"
                style={{ width: '100%', marginTop: '10px' }}
              >

                <LockKeyhole size={16} />

                {loginLoading ? 'Logging in...' : 'Login as Owner'}

              </button>


            </form>

          </div>

        </div>

      )}


      {/* CART DRAWER */}

      {cartOpen && (

        <div
          className="overlay"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) {
              setCartOpen(false);
            }
          }}
        >

          <aside className="cart-drawer">


            <div className="drawer-header">

              <div>

                <span className="eyebrow">
                  YOUR GREEN PICKS
                </span>

                <h2>
                  My Cart <span>({cartCount})</span>
                </h2>

              </div>

              <button
                className="icon-button"
                onClick={() => setCartOpen(false)}
                aria-label="Close cart"
              >
                <X />
              </button>

            </div>


            {cart.length === 0 ? (

              <div className="cart-empty">

                <span>
                  <ShoppingBag size={30} />
                </span>

                <h3>
                  Your cart is waiting to bloom.
                </h3>

                <p>
                  Add a few plants you love and they'll appear here.
                </p>

                <button
                  className="primary-button"
                  onClick={() => setCartOpen(false)}
                >
                  Explore plants
                </button>

              </div>

            ) : (

              <>

                <div className="cart-items">

                  {cart.map((item) => (

                    <div className="cart-item" key={item.key}>

                      <div className="cart-item-details">

                        <strong>{item.name}</strong>

                        <small>
                          {item.size} · ₹{item.price} each
                        </small>

                        <b>
                          ₹{item.price * item.quantity}
                        </b>

                      </div>


                      <div className="quantity-control">

                        <button
                          onClick={() => changeQuantity(item.key, -1)}
                          aria-label="Decrease quantity"
                        >
                          <Minus size={14} />
                        </button>

                        <span>{item.quantity}</span>

                        <button
                          onClick={() => changeQuantity(item.key, 1)}
                          aria-label="Increase quantity"
                        >
                          <Plus size={14} />
                        </button>

                        <button
                          className="remove-button"
                          onClick={() =>
                            setCart((current) =>
                              current.filter(
                                (x) => x.key !== item.key
                              )
                            )
                          }
                          aria-label="Remove item"
                        >
                          <Trash2 size={15} />
                        </button>

                      </div>

                    </div>

                  ))}

                </div>


                <div className="cart-summary">

                  <div>
                    <span>Estimated total</span>
                    <strong>₹{cartTotal}</strong>
                  </div>

                  <p>
                    This is an enquiry, not a purchase.
                    The nursery will confirm availability
                    and final pricing.
                  </p>

                  <button
                    className="whatsapp-button"
                    onClick={sendWhatsAppOrder}
                  >
                    Send enquiry on WhatsApp
                    <ArrowRight size={17} />
                  </button>

                  <button
                    className="continue-button"
                    onClick={() => setCartOpen(false)}
                  >
                    Continue browsing
                  </button>

                </div>

              </>

            )}

          </aside>

        </div>

      )}

    </div>

  );

}

export default App;