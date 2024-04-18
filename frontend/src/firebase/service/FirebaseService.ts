import { db } from "../Firebase";
import {
  collection,
  getDocs
} from "firebase/firestore";

export async function readCollectionFromFirestore<T>(collectionName: string): Promise<T[]> {
  try {
    const querySnapshot = await getDocs(collection(db, collectionName));
    const dataList: T[] = [];
    querySnapshot.forEach((doc) => {
      dataList.push({ id: doc.id, ...doc.data() } as T);
    });
    //console.log(`${dataList.length} documents read from ${collectionName}`);
    return dataList;
  } catch (e) {
    console.error(`Error reading documents from ${collectionName}: `, e);
    throw e;
  }
}