import React, { useState } from "react";
import { View, Text, StyleSheet, SafeAreaView } from "react-native";
import { NavigationContainer } from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { Button, ButtonGroup } from "react-native-elements";

const Stack = createNativeStackNavigator();

/*
Correct Answers:
1. 3
2. True
3. Apple and Banana
*/

const quizData = [
  {
    prompt: "What is 1 + 2?",
    type: "multiple-choice",
    choices: ["3", "4", "5", "6"],
    correct: 0,
  },
  {
    prompt: "Candy is sweet. True or False.",
    type: "true-false",
    choices: ["True", "False"],
    correct: 0,
  },
  {
    prompt: "Which of the following are fruits?",
    type: "multiple-answer",
    choices: ["Apple", "Carrot", "Banana", "Potato"],
    correct: [0, 2],
  },
];

export function Question({ route, navigation }) {
  const { data, index, answers } = route.params;
  const question = data[index];

  const [selected, setSelected] = useState(
    question.type === "multiple-answer" ? [] : null
  );

  const handleSelect = (value) => {
    if (question.type === "multiple-answer") {
      if (selected.includes(value)) {
        setSelected(selected.filter((item) => item !== value));
      } else {
        setSelected([...selected, value]);
      }
    } else {
      setSelected(value);
    }
  };

  const handleNext = () => {
    const updatedAnswers = [...answers, selected];

    if (index + 1 < data.length) {
      navigation.push("Question", {
        data,
        index: index + 1,
        answers: updatedAnswers,
      });
    } else {
      navigation.navigate("Summary", {
        data,
        answers: updatedAnswers,
      });
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <Text style={styles.question}>{question.prompt}</Text>

      <ButtonGroup
        testID="choices"
        vertical
        buttons={question.choices}
        selectedIndex={
          question.type !== "multiple-answer" ? selected : undefined
        }
        selectedIndexes={
          question.type === "multiple-answer" ? selected : undefined
        }
        onPress={handleSelect}
        containerStyle={{
          width: "80%",
          alignSelf: "center",
          borderWidth: 0,
          backgroundColor: "white",
        }}
      />

      <Button
        title="Next Question"
        testID="next-question"
        onPress={handleNext}
        containerStyle={{
          width: "80%",
          alignSelf: "center",
          marginTop: 20,
        }}
        buttonStyle={{
          borderRadius: 10,
        }}
      />
    </SafeAreaView>
  );
}

export function Summary({ route }) {
  const { data, answers } = route.params;
  let score = 0;

  data.forEach((question, index) => {
    const userAnswer = answers[index];

    if (Array.isArray(question.correct)) {
      if (
        JSON.stringify([...userAnswer].sort()) ===
        JSON.stringify([...question.correct].sort())
      ) {
        score++;
      }
    } else {
      if (userAnswer === question.correct) {
        score++;
      }
    }
  });

  return (
    <SafeAreaView style={styles.container}>
      <Text style={styles.summaryTitle}>
        Summary
      </Text>

      <Text testID="total" style={styles.score}>
        Score: {score} / {data.length}
      </Text>

      {data.map((question, index) => (
        <View key={index} style={styles.summaryBox}>
          <Text style={styles.question}>
            {question.prompt}
          </Text>

          {question.choices.map((choice, i) => {
            const isCorrect = Array.isArray(question.correct)
              ? question.correct.includes(i)
              : question.correct === i;

            const userSelected = Array.isArray(answers[index])
              ? answers[index].includes(i)
              : answers[index] === i;

            return (
              <Text
                key={i}
                style={{
                  color: isCorrect ? "green" : "black",
                  textDecorationLine:
                    userSelected && !isCorrect
                      ? "line-through"
                      : "none",
                  textAlign: "center",
                  fontSize: 16,
                  marginVertical: 2,
                }}
              >
                {choice}
              </Text>
            );
          })}
        </View>
      ))}
    </SafeAreaView>
  );
}

export default function App() {
  return (
    <NavigationContainer>
      <Stack.Navigator>
        <Stack.Screen
          name="Question"
          component={Question}
          initialParams={{
            data: quizData,
            index: 0,
            answers: [],
          }}
        />
        <Stack.Screen
          name="Summary"
          component={Summary}
        />
      </Stack.Navigator>
    </NavigationContainer>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: 20,
    paddingTop: 10,
  },

  question: {
    fontSize: 20,
    marginBottom: 20,
    textAlign: "center",
    fontWeight: "bold",
  },

  summaryTitle: {
    fontSize: 30,
    fontWeight: "bold",
    textAlign: "center",
    marginBottom: 10,
  },

  score: {
    fontSize: 22,
    textAlign: "center",
    marginBottom: 25,
  },

  summaryBox: {
    marginBottom: 25,
  },
});