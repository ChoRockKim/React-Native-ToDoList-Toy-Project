import Fontisto from "@expo/vector-icons/Fontisto";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { StatusBar } from "expo-status-bar";
import { useEffect, useState } from "react";

import {
  Alert,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import themeColor from "../color.js";

const STORAGE_KEY = "toDos";

export default function Index() {
  const [toDos, setToDos] = useState({});
  const [text, setText] = useState("");
  const [working, setWorking] = useState(true);
  const [editText, setEditText] = useState("");

  const loadWorking = async () => {
    const res = await AsyncStorage.getItem("isWorking");
    if (res === "false") {
      setWorking(false);
    } else {
      setWorking(true);
    }
  };

  useEffect(() => {
    loadWorking();
  }, []);

  const travel = async () => {
    setWorking(false);
    await AsyncStorage.setItem("isWorking", "false");
  };

  const work = async () => {
    setWorking(true);
    await AsyncStorage.setItem("isWorking", "true");
  };
  const onChangeText = (payload: string): void => setText(payload);

  const saveToDos = async (toSave: {}) => {
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(toSave));
  };

  const loadToDos = async () => {
    const s = await AsyncStorage.getItem(STORAGE_KEY);
    if (typeof s === "string") {
      setToDos(JSON.parse(s));
    }
  };

  useEffect(() => {
    loadToDos();
  }, []);

  const addToDo = async () => {
    if (text === "") {
      return;
    }

    const newToDos = {
      ...toDos,
      [Date.now()]: {
        text: text,
        working: working,
        finished: false,
        edit: false,
      },
    };
    setToDos(newToDos);
    await saveToDos(newToDos);
    setText("");
  };
  // useEffect(() => {
  //   console.log(toDos);
  // }, [toDos]);

  const deleteToDo = async (id: string) => {
    Alert.alert("Delete To Do?", "Are you sure?", [
      { text: "Cancel" },
      {
        text: "I'm Sure",
        onPress: () => {
          const newToDos = { ...toDos };
          delete newToDos[id];
          setToDos(newToDos);
          saveToDos(newToDos);
        },
      },
    ]);
    return;
  };
  const changeFinish = (key: string) => {
    const newToDos = { ...toDos };
    const status = newToDos[key].finished;

    if (status) {
      newToDos[key].finished = false;
    } else {
      newToDos[key].finished = true;
    }
    setToDos(newToDos);
    saveToDos(newToDos);

    console.log(newToDos[key]);
  };

  const handleEdit = async (key: string) => {
    const newToDos = { ...toDos };
    if (newToDos[key].edit === true) {
      newToDos[key].edit = false;
      setToDos(newToDos);
      saveToDos(newToDos);
      return;
    }
    newToDos[key].edit = true;
    setToDos(newToDos);
    saveToDos(newToDos);
    const text = newToDos[key].text;
    setEditText(text);
  };
  const submitEditText = async (key: string) => {
    const newToDos = { ...toDos };
    newToDos[key].text = editText;
    newToDos[key].edit = false;
    setToDos(newToDos);
    saveToDos(newToDos);
  };

  return (
    <>
      <StatusBar style="light" />
      <View style={styles.container}>
        <View style={styles.header}>
          <TouchableOpacity onPress={work}>
            <Text
              style={{
                ...styles.btnText,
                color: working ? "white" : themeColor.grey,
              }}
            >
              Work
            </Text>
          </TouchableOpacity>
          <TouchableOpacity onPress={travel}>
            <Text
              style={{
                ...styles.btnText,
                color: !working ? "white" : themeColor.grey,
              }}
            >
              Travel
            </Text>
          </TouchableOpacity>
        </View>

        <TextInput
          returnKeyType="done"
          onSubmitEditing={addToDo}
          onChangeText={onChangeText}
          value={text}
          placeholder={working ? "Add a To Do" : "Where do you want to go?"}
          style={styles.input}
        ></TextInput>
        <ScrollView style={{ flex: 1 }}>
          {Object.keys(toDos).map((key) => {
            return toDos[key].working === working ? (
              <TouchableOpacity
                key={key}
                onPress={() => {
                  handleEdit(key);
                }}
              >
                <View style={styles.toDo} key={key}>
                  <View style={{ flexDirection: "row" }}>
                    <TouchableOpacity
                      style={styles.checkBoxContainer}
                      onPress={() => {
                        changeFinish(key);
                      }}
                      style={styles.checkBox}
                    >
                      {!toDos[key].finished ? (
                        <Fontisto
                          name="checkbox-passive"
                          size={24}
                          color="white"
                        />
                      ) : (
                        <Fontisto
                          name="checkbox-active"
                          size={24}
                          color="white"
                        />
                      )}
                    </TouchableOpacity>
                    <View style={styles.toDoTextContainer}>
                      {toDos[key].edit === true ? (
                        <TextInput
                          value={editText}
                          style={styles.editText}
                          onChangeText={(payload) => {
                            setEditText(payload);
                          }}
                          onSubmitEditing={() => submitEditText(key)}
                        ></TextInput>
                      ) : (
                        <Text
                          style={[
                            styles.toDoText,
                            toDos[key].finished ? styles.finishedText : null,
                          ]}
                        >
                          {toDos[key].text}
                        </Text>
                      )}
                    </View>
                    <TouchableOpacity
                      style={styles.trashContainer}
                      onPress={() => deleteToDo(key)}
                    >
                      <Fontisto name="trash" size={20} color="gray" />
                    </TouchableOpacity>
                  </View>
                </View>
              </TouchableOpacity>
            ) : null;
          })}
        </ScrollView>
        <View style={{ flex: 0.1 }}></View>
      </View>
    </>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: themeColor.bg,
    paddingHorizontal: 20,
  },
  header: {
    flexDirection: "row",
    marginTop: 100,
    justifyContent: "space-between",
  },
  btnText: {
    fontSize: 38,
    fontWeight: 600,
  },
  input: {
    backgroundColor: "white",
    paddingVertical: 15,
    paddingHorizontal: 20,
    borderRadius: 30,
    marginTop: 20,
    fontSize: 18,
    marginBottom: 20,
  },
  toDo: {
    backgroundColor: themeColor.toDoBg,
    marginBottom: 10,
    paddingVertical: 20,
    paddingHorizontal: 30,
    borderRadius: 30,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  checkBoxContainer: {
    flex: 1,
  },
  toDoTextContainer: {
    flex: 12,
  },
  trashContainer: {
    flex: 1,
    marginLeft: 10,
  },
  toDoText: {
    fontSize: 20,
    color: "white",
    fontWeight: 500,
  },
  editText: {
    fontSize: 20,
    color: "black",
    fontWeight: 500,
    backgroundColor: "white",
    borderRadius: 2,
  },
  checkBox: {
    marginRight: 10,
  },
  finishedText: {
    textDecorationLine: "line-through",
    color: "grey",
  },
});
