/// BagsFM Network Layer
/// Minimal Rust network component for distributed token claim processing
/// and bot token distribution coordination

use serde::{Deserialize, Serialize};

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct NetworkMessage {
    pub id: String,
    pub message_type: String,
    pub payload: serde_json::Value,
    pub timestamp: chrono::DateTime<chrono::Utc>,
}

impl NetworkMessage {
    pub fn new(message_type: &str, payload: serde_json::Value) -> Self {
        Self {
            id: uuid::Uuid::new_v4().to_string(),
            message_type: message_type.to_string(),
            payload,
            timestamp: chrono::Utc::now(),
        }
    }
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct NetworkNode {
    pub node_id: String,
    pub node_type: String,
    pub status: String,
    pub last_heartbeat: chrono::DateTime<chrono::Utc>,
}

impl Default for NetworkNode {
    fn default() -> Self {
        Self {
            node_id: uuid::Uuid::new_v4().to_string(),
            node_type: "bagsfm-processor".to_string(),
            status: "active".to_string(),
            last_heartbeat: chrono::Utc::now(),
        }
    }
}

pub struct BagsFMNetwork {
    pub node: NetworkNode,
    pub peers: Vec<NetworkNode>,
}

impl BagsFMNetwork {
    pub fn new() -> Self {
        Self {
            node: NetworkNode::default(),
            peers: Vec::new(),
        }
    }
    
    pub fn add_peer(&mut self, peer: NetworkNode) {
        self.peers.push(peer);
    }
    
    pub fn broadcast_claim(&self, claim_id: &str) -> NetworkMessage {
        NetworkMessage::new("claim_created", serde_json::json!({
            "claim_id": claim_id,
            "node_id": self.node.node_id,
        }))
    }
    
    pub fn broadcast_distribution(&self, distribution_id: &str) -> NetworkMessage {
        NetworkMessage::new("distribution_started", serde_json::json!({
            "distribution_id": distribution_id,
            "node_id": self.node.node_id,
        }))
    }
}
