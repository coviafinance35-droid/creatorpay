use crate::models::{
    ClaimRequest, ClaimResponse, DistributionRequest, DistributionResponse,
    NetworkState, Claim, Distribution,
};
use std::sync::Arc;
use tokio::sync::RwLock;
use chrono::Utc;

pub async fn handle_create_claim(
    req: ClaimRequest,
    state: Arc<RwLock<NetworkState>>,
) -> Result<impl warp::Reply, warp::Rejection> {
    let mut state = state.write().await;
    let claim = state.create_claim(req);
    
    let response = ClaimResponse {
        claim_id: claim.claim_id,
        creator_id: claim.creator_id,
        tiktok_handle: claim.tiktok_handle,
        amount: claim.amount,
        status: claim.status,
        created_at: claim.created_at,
    };
    
    Ok(warp::reply::json(&response))
}

pub async fn handle_check_claim(
    claim_id: String,
    state: Arc<RwLock<NetworkState>>,
) -> Result<impl warp::Reply, warp::Rejection> {
    let state = state.read().await;
    
    match state.get_claim(&claim_id) {
        Some(claim) => {
            let response = ClaimResponse {
                claim_id: claim.claim_id,
                creator_id: claim.creator_id,
                tiktok_handle: claim.tiktok_handle,
                amount: claim.amount,
                status: claim.status,
                created_at: claim.created_at,
            };
            Ok(warp::reply::json(&response))
        }
        None => {
            let error = serde_json::json!({"error": "Claim not found"});
            Ok(warp::reply::json(&error))
        }
    }
}

pub async fn handle_distribute_tokens(
    req: DistributionRequest,
    state: Arc<RwLock<NetworkState>>,
) -> Result<impl warp::Reply, warp::Rejection> {
    let mut state = state.write().await;
    let distribution = state.create_distribution(req);
    
    let response = DistributionResponse {
        distribution_id: distribution.distribution_id,
        creator_id: distribution.creator_id,
        tokens_distributed: distribution.tokens_distributed,
        recipient_count: distribution.recipient_count,
        status: distribution.status,
        created_at: distribution.created_at,
    };
    
    Ok(warp::reply::json(&response))
}

pub async fn handle_distribution_status(
    distribution_id: String,
    state: Arc<RwLock<NetworkState>>,
) -> Result<impl warp::Reply, warp::Rejection> {
    let state = state.read().await;
    
    match state.get_distribution(&distribution_id) {
        Some(dist) => {
            let response = DistributionResponse {
                distribution_id: dist.distribution_id,
                creator_id: dist.creator_id,
                tokens_distributed: dist.tokens_distributed,
                recipient_count: dist.recipient_count,
                status: dist.status,
                created_at: dist.created_at,
            };
            Ok(warp::reply::json(&response))
        }
        None => {
            let error = serde_json::json!({"error": "Distribution not found"});
            Ok(warp::reply::json(&error))
        }
    }
}
