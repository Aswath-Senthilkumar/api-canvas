"use client"

import type React from "react"
import { createContext, useContext, useEffect, useState } from "react"
import { initializeApp } from "firebase/app"
import {
  getAuth,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut as firebaseSignOut,
  GoogleAuthProvider,
  signInWithPopup,
  type User,
} from "firebase/auth"
import { getFirestore, doc, setDoc, getDoc, updateDoc, arrayUnion, arrayRemove } from "firebase/firestore"
import { firebaseConfig } from "./firebase-config"

// Initialize Firebase
const app = typeof window !== "undefined" ? initializeApp(firebaseConfig) : null
const auth = typeof window !== "undefined" ? getAuth(app) : null
const db = typeof window !== "undefined" ? getFirestore(app) : null
const googleProvider = typeof window !== "undefined" ? new GoogleAuthProvider() : null

// Types
type FavoriteAPI = {
  name: string
  description: string
  category: string
  link: string
}

type FirebaseContextType = {
  user: User | null
  loading: boolean
  signIn: (email: string, password: string) => Promise<void>
  signUp: (email: string, password: string) => Promise<void>
  signOut: () => Promise<void>
  signInWithGoogle: () => Promise<void>
  addFavorite: (api: FavoriteAPI) => Promise<void>
  removeFavorite: (apiName: string) => Promise<void>
  favorites: FavoriteAPI[]
  loadingFavorites: boolean
}

// Create context
const FirebaseContext = createContext<FirebaseContextType | null>(null)

// Provider component
export function FirebaseProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(true)
  const [favorites, setFavorites] = useState<FavoriteAPI[]>([])
  const [loadingFavorites, setLoadingFavorites] = useState(false)

  // Listen for auth state changes
  useEffect(() => {
    if (!auth) return

    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setUser(user)
      setLoading(false)

      if (user) {
        fetchFavorites(user.uid)
      } else {
        setFavorites([])
      }
    })

    return () => unsubscribe()
  }, [])

  // Fetch user favorites
  const fetchFavorites = async (userId: string) => {
    if (!db) return

    setLoadingFavorites(true)
    try {
      const userDocRef = doc(db, "users", userId)
      const userDoc = await getDoc(userDocRef)

      if (userDoc.exists()) {
        const userData = userDoc.data()
        setFavorites(userData.favorites || [])
      } else {
        // Create user document if it doesn't exist
        await setDoc(userDocRef, { favorites: [] })
        setFavorites([])
      }
    } catch (error) {
      console.error("Error fetching favorites:", error)
    } finally {
      setLoadingFavorites(false)
    }
  }

  // Sign in with email and password
  const signIn = async (email: string, password: string) => {
    if (!auth) throw new Error("Firebase auth not initialized")

    try {
      await signInWithEmailAndPassword(auth, email, password)
    } catch (error) {
      console.error("Error signing in:", error)
      throw error
    }
  }

  // Sign up with email and password
  const signUp = async (email: string, password: string) => {
    if (!auth || !db) throw new Error("Firebase not initialized")

    try {
      const userCredential = await createUserWithEmailAndPassword(auth, email, password)

      // Create user document in Firestore
      await setDoc(doc(db, "users", userCredential.user.uid), {
        email,
        favorites: [],
      })
    } catch (error) {
      console.error("Error signing up:", error)
      throw error
    }
  }

  // Sign in with Google
  const signInWithGoogle = async () => {
    if (!auth || !db || !googleProvider) throw new Error("Firebase not initialized")

    try {
      const result = await signInWithPopup(auth, googleProvider)
      const user = result.user

      // Check if user document exists
      const userDocRef = doc(db, "users", user.uid)
      const userDoc = await getDoc(userDocRef)

      if (!userDoc.exists()) {
        // Create user document if it doesn't exist
        await setDoc(userDocRef, {
          email: user.email,
          favorites: [],
        })
      }
    } catch (error) {
      console.error("Error signing in with Google:", error)
      throw error
    }
  }

  // Sign out
  const signOut = async () => {
    if (!auth) throw new Error("Firebase auth not initialized")

    try {
      await firebaseSignOut(auth)
    } catch (error) {
      console.error("Error signing out:", error)
      throw error
    }
  }

  // Add API to favorites
  const addFavorite = async (api: FavoriteAPI) => {
    if (!db || !user) throw new Error("Firebase not initialized or user not logged in")

    try {
      const userDocRef = doc(db, "users", user.uid)

      // Check if API is already in favorites
      const isAlreadyFavorite = favorites.some((fav) => fav.name === api.name)

      if (!isAlreadyFavorite) {
        await updateDoc(userDocRef, {
          favorites: arrayUnion(api),
        })

        setFavorites((prev) => [...prev, api])
      }
    } catch (error) {
      console.error("Error adding favorite:", error)
      throw error
    }
  }

  // Remove API from favorites
  const removeFavorite = async (apiName: string) => {
    if (!db || !user) throw new Error("Firebase not initialized or user not logged in")

    try {
      const userDocRef = doc(db, "users", user.uid)

      // Find the API to remove
      const apiToRemove = favorites.find((fav) => fav.name === apiName)

      if (apiToRemove) {
        await updateDoc(userDocRef, {
          favorites: arrayRemove(apiToRemove),
        })

        setFavorites((prev) => prev.filter((fav) => fav.name !== apiName))
      }
    } catch (error) {
      console.error("Error removing favorite:", error)
      throw error
    }
  }

  const value = {
    user,
    loading,
    signIn,
    signUp,
    signOut,
    signInWithGoogle,
    addFavorite,
    removeFavorite,
    favorites,
    loadingFavorites,
  }

  return <FirebaseContext.Provider value={value}>{children}</FirebaseContext.Provider>
}

// Custom hook to use the Firebase context
export const useFirebase = () => {
  const context = useContext(FirebaseContext)
  if (!context) {
    throw new Error("useFirebase must be used within a FirebaseProvider")
  }
  return context
}
