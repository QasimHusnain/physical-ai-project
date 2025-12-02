---
sidebar_position: 14
title: "Chapter 14: LLM-Powered Cognitive Planning"
---

# Chapter 14: LLM-Powered Cognitive Planning

## Learning Objectives
- [ ] Use LLMs for task decomposition
- [ ] Ground language to robot actions
- [ ] Implement RAG for robot knowledge
- [ ] Handle error recovery and replanning
- [ ] Build a tidying robot (Mini Project)

---

## 14.1 Task Decomposition with LLMs

```python
from openai import OpenAI

client = OpenAI()

def decompose_task(high_level_command):
    prompt = f"""
    You are a robot task planner. Break down this command into atomic actions:
    Command: "{high_level_command}"
    
    Available actions:
    - navigate_to(location)
    - pick_up(object)
    - place_at(location)
    - open(container)
    - close(container)
    
    Return a JSON list of actions.
    """
    
    response = client.chat.completions.create(
        model="gpt-4",
        messages=[{"role": "user", "content": prompt}],
        response_format={"type": "json_object"}
    )
    
    return json.loads(response.choices[0].message.content)

# Example
plan = decompose_task("Clean the table")
# Returns: [
#   {"action": "navigate_to", "args": ["table"]},
#   {"action": "pick_up", "args": ["cup"]},
#   {"action": "place_at", "args": ["sink"]},
#   ...
# ]
```

---

## 14.2 Grounding Language to Actions

```python
class ActionGrounder:
    def __init__(self):
        self.action_map = {
            'navigate_to': self.navigate,
            'pick_up': self.grasp,
            'place_at': self.place,
        }
        
    def execute_plan(self, plan):
        for step in plan:
            action_name = step['action']
            args = step['args']
            
            if action_name in self.action_map:
                self.action_map[action_name](*args)
            else:
                print(f"Unknown action: {action_name}")
                
    def navigate(self, location):
        # Send navigation goal
        goal = self.locations[location]
        self.navigator.goToPose(goal)
        
    def grasp(self, object_name):
        # Detect object
        bbox = self.detect_object(object_name)
        # Move arm
        self.move_arm_to(bbox)
        # Close gripper
        self.gripper.close()
```

---

## 14.3 RAG for Robot Knowledge

```python
from qdrant_client import QdrantClient
from openai import OpenAI

class RobotRAG:
    def __init__(self):
        self.qdrant = QdrantClient(url="localhost", port=6333)
        self.openai = OpenAI()
        
    def query_knowledge(self, question):
        # Get embedding
        embedding = self.openai.embeddings.create(
            input=question,
            model="text-embedding-3-small"
        ).data[0].embedding
        
        # Search knowledge base
        results = self.qdrant.search(
            collection_name="robot_knowledge",
            query_vector=embedding,
            limit=3
        )
        
        # Build context
        context = "\n".join([r.payload['text'] for r in results])
        
        # Generate answer
        response = self.openai.chat.completions.create(
            model="gpt-4",
            messages=[
                {"role": "system", "content": f"Context: {context}"},
                {"role": "user", "content": question}
            ]
        )
        
        return response.choices[0].message.content
```

---

## 14.4 Error Recovery

```python
class RobustPlanner:
    def execute_with_recovery(self, plan):
        for i, step in enumerate(plan):
            success = self.execute_step(step)
            
            if not success:
                self.get_logger().error(f"Step {i} failed: {step}")
                
                # Ask LLM for recovery
                recovery_plan = self.replan(plan, failed_step=i)
                
                # Execute recovery
                self.execute_with_recovery(recovery_plan)
                return
                
    def replan(self, original_plan, failed_step):
        prompt = f"""
        The robot failed at step {failed_step}: {original_plan[failed_step]}
        Original plan: {original_plan}
        
        Generate a recovery plan to complete the task.
        """
        
        response = client.chat.completions.create(
            model="gpt-4",
            messages=[{"role": "user", "content": prompt}]
        )
        
        return json.loads(response.choices[0].message.content)
```

---

## 14.5 Mini Project: Tidying Robot

```python
class TidyingRobot(Node):
    def __init__(self):
        super().__init__('tidying_robot')
        self.planner = RobustPlanner()
        self.grounder = ActionGrounder()
        
    def tidy_room(self, room_description):
        # Get high-level plan
        command = f"Tidy the room: {room_description}"
        plan = decompose_task(command)
        
        self.get_logger().info(f"Plan: {plan}")
        
        # Execute with error recovery
        self.planner.execute_with_recovery(plan)
        
        self.get_logger().info("Room tidied!")

# Usage
robot = TidyingRobot()
robot.tidy_room("There are cups on the table and books on the floor")
```

---

## Summary

✅ **LLM planning**: Task decomposition with GPT-4
✅ **Grounding**: Map language to robot actions
✅ **RAG**: Knowledge retrieval for robots
✅ **Error recovery**: Replanning when actions fail

---

## Next: Chapter 15 - Voice Command Integration
