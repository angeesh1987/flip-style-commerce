import React, { useEffect, useState } from "react";
import { ActivityIndicator, FlatList, Image, SafeAreaView, StatusBar, StyleSheet, Text, TouchableOpacity, View, Alert } from "react-native";
import { StatusBar as ExpoStatusBar } from "expo-status-bar";

const API_URL = process.env.EXPO_PUBLIC_API_URL || "http://10.0.2.2:8080/api";

export default function App() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [cartCount, setCartCount] = useState(0);
  const [error, setError] = useState("");

  async function loadProducts() {
    try {
      setError("");
      const response = await fetch(`${API_URL}/products`);
      if (!response.ok) throw new Error(`API returned ${response.status}`);
      setProducts(await response.json());
    } catch (e) {
      setError("Could not connect to the store API. Check the API URL and network.");
    } finally { setLoading(false); }
  }

  useEffect(() => { loadProducts(); }, []);

  async function addToCart(product) {
    try {
      const response = await fetch(`${API_URL}/cart`, {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ productId: product._id, quantity: 1 })
      });
      if (!response.ok) throw new Error("Could not add item");
      setCartCount(n => n + 1);
      Alert.alert("Added to cart", `${product.name} added successfully.`);
    } catch (e) { Alert.alert("Cart error", e.message); }
  }

  const renderProduct = ({ item }) => (
    <View style={styles.card}>
      <Image source={{ uri: item.image }} style={styles.productImage} />
      <View style={styles.cardBody}>
        <Text style={styles.productName}>{item.name}</Text>
        <Text style={styles.category}>{item.category}</Text>
        <Text style={styles.description} numberOfLines={2}>{item.description}</Text>
        <View style={styles.cardFooter}>
          <Text style={styles.price}>₹{Number(item.price).toLocaleString("en-IN")}</Text>
          <TouchableOpacity style={styles.addButton} onPress={() => addToCart(item)}>
            <Text style={styles.addButtonText}>ADD</Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );

  return (
    <SafeAreaView style={styles.safe}>
      <ExpoStatusBar style="light" />
      <StatusBar barStyle="light-content" />
      <View style={styles.header}>
        <View><Text style={styles.brand}>ShopEasy</Text><Text style={styles.tagline}>Everything you love, in one place</Text></View>
        <View style={styles.cart}><Text style={styles.cartText}>Cart {cartCount}</Text></View>
      </View>
      <View style={styles.banner}>
        <Text style={styles.bannerSmall}>WELCOME OFFER</Text>
        <Text style={styles.bannerTitle}>Discover great deals</Text>
        <Text style={styles.bannerSub}>Shop your everyday favourites</Text>
      </View>
      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>Popular products</Text>
        <Text style={styles.sectionCaption}>{products.length} items</Text>
      </View>
      {loading ? <ActivityIndicator size="large" style={{ marginTop: 40 }} /> :
        error ? <View style={styles.message}><Text>{error}</Text><TouchableOpacity onPress={loadProducts}><Text style={styles.retry}>Try again</Text></TouchableOpacity></View> :
        <FlatList data={products} keyExtractor={item => item._id} renderItem={renderProduct} numColumns={2}
          contentContainerStyle={styles.list} columnWrapperStyle={styles.row} />}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: "#f4f6f8" },
  header: { backgroundColor: "#1769aa", paddingHorizontal: 18, paddingVertical: 16, flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  brand: { color: "#fff", fontSize: 23, fontWeight: "800" }, tagline: { color: "#dceeff", fontSize: 11, marginTop: 2 },
  cart: { backgroundColor: "#fff", borderRadius: 18, paddingHorizontal: 14, paddingVertical: 9 }, cartText: { color: "#1769aa", fontWeight: "700" },
  banner: { margin: 14, borderRadius: 14, padding: 20, backgroundColor: "#ffe7b3" },
  bannerSmall: { color: "#805300", fontWeight: "800", fontSize: 10, letterSpacing: 1 },
  bannerTitle: { color: "#342300", fontSize: 22, fontWeight: "800", marginTop: 5 },
  bannerSub: { color: "#654b20", marginTop: 4 },
  sectionHeader: { paddingHorizontal: 16, flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 10 },
  sectionTitle: { fontSize: 18, fontWeight: "800", color: "#18212b" }, sectionCaption: { color: "#66717d" },
  list: { paddingHorizontal: 10, paddingBottom: 24 }, row: { justifyContent: "space-between" },
  card: { backgroundColor: "#fff", width: "48.5%", borderRadius: 12, overflow: "hidden", marginBottom: 12, elevation: 2 },
  productImage: { width: "100%", height: 130, backgroundColor: "#e9edf1" },
  cardBody: { padding: 10 }, productName: { fontSize: 14, fontWeight: "700", color: "#1c2733" },
  category: { fontSize: 11, color: "#1769aa", marginTop: 3 }, description: { fontSize: 11, color: "#697582", marginTop: 5, minHeight: 28 },
  cardFooter: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginTop: 9 },
  price: { fontSize: 15, fontWeight: "800", color: "#17212b" },
  addButton: { backgroundColor: "#ffcf33", borderRadius: 6, paddingHorizontal: 12, paddingVertical: 7 },
  addButtonText: { fontWeight: "800", color: "#342900", fontSize: 11 },
  message: { alignItems: "center", padding: 25 }, retry: { color: "#1769aa", fontWeight: "700", marginTop: 12 }
});
