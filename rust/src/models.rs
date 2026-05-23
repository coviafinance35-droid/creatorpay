use serde::{Deserialize, Serialize};
use chrono::{DateTime, Utc};
use std::collections::HashMap;

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct ClaimRequest {
    pub creator_id: u32,
    pub tiktok_handle: String,
    pub amount: String,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct ClaimResponse {
    pub claim_id: String,
    pub creator_id: u32,
    pub tiktok_handle: String,
    pub amount: String,
    pub status: String,
    pub created_at: DateTime<Utc>,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct DistributionRequest {
    pub creator_id: u32,
    pub tokens_to_distribute: String,
    pub recipient_count: u32,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct DistributionResponse {
    pub distribution_id: String,
    pub creator_id: u32,
    pub tokens_distributed: String,
    pub recipient_count: u32,
    pub status: String,
    pub created_at: DateTime<Utc>,
}

#[derive(Debug, Clone)]
pub struct Claim {
    pub claim_id: String,
    pub creator_id: u32,
    pub tiktok_handle: String,
    pub amount: String,
    pub status: String,
    pub created_at: DateTime<Utc>,
    pub claimed_at: Option<DateTime<Utc>>,
}

#[derive(Debug, Clone)]
pub struct Distribution {
    pub distribution_id: String,
    pub creator_id: u32,
    pub tokens_distributed: String,
    pub recipient_count: u32,
    pub status: String,
    pub created_at: DateTime<Utc>,
    pub completed_at: Option<DateTime<Utc>>,
}

pub struct NetworkState {
    pub claims: HashMap<String, Claim>,
    pub distributions: HashMap<String, Distribution>,
}

impl NetworkState {
    pub fn new() -> Self {
        Self {
            claims: HashMap::new(),
            distributions: HashMap::new(),
        }
    }
    
    pub fn create_claim(&mut self, req: ClaimRequest) -> Claim {
        let claim = Claim {
            claim_id: uuid::Uuid::new_v4().to_string(),
            creator_id: req.creator_id,
            tiktok_handle: req.tiktok_handle,
            amount: req.amount,
            status: "PENDING".to_string(),
            created_at: Utc::now(),
            claimed_at: None,
        };
        
        self.claims.insert(claim.claim_id.clone(), claim.clone());
        claim
    }
    
    pub fn get_claim(&self, claim_id: &str) -> Option<Claim> {
        self.claims.get(claim_id).cloned()
    }
    
    pub fn create_distribution(&mut self, req: DistributionRequest) -> Distribution {
        let dist = Distribution {
            distribution_id: uuid::Uuid::new_v4().to_string(),
            creator_id: req.creator_id,
            tokens_distributed: req.tokens_to_distribute,
            recipient_count: req.recipient_count,
            status: "PENDING".to_string(),
            created_at: Utc::now(),
            completed_at: None,
        };
        
        self.distributions.insert(dist.distribution_id.clone(), dist.clone());
        dist
    }
    
    pub fn get_distribution(&self, distribution_id: &str) -> Option<Distribution> {
        self.distributions.get(distribution_id).cloned()
    }
}
